using System;
using System.Collections.Concurrent;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;

namespace WLFScout
{
    // WLF Scout: World League Football kayit dosyasini yalnizca OKUYAN scout uygulamasi.
    // Oyuna veya kayda hicbir sey yazmaz.
    static class Program
    {
        const string Host = "https://wlf-scout.local/";
        const string ClassName = "WLFScoutWindow";
        const uint WM_APP_RUN = Native.WM_APP + 1;

        static IntPtr hwnd;
        static Native.WndProc wndProcRef; // GC'den korumak icin
        static CoreWebView2Controller controller;
        static CoreWebView2 core;
        static UiContext ui;

        static readonly string SavePath = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
            "World League Football", "cloud", "career.wlf");

        [STAThread]
        static int Main()
        {
            try { Native.SetProcessDpiAwarenessContext(new IntPtr(-4)); } catch { }

            IntPtr hInst = Native.GetModuleHandleW(null);
            IntPtr icon = LoadIcon();
            wndProcRef = WndProc;
            var wc = new Native.WNDCLASSEX
            {
                cbSize = (uint)Marshal.SizeOf<Native.WNDCLASSEX>(),
                lpfnWndProc = Marshal.GetFunctionPointerForDelegate(wndProcRef),
                hInstance = hInst,
                hIcon = icon,
                hIconSm = icon,
                hCursor = Native.LoadCursorW(IntPtr.Zero, new IntPtr(32512)),
                hbrBackground = Native.CreateSolidBrush(0x00161210), // RGB(15,18,22) -> BGR
                lpszClassName = ClassName,
            };
            if (Native.RegisterClassExW(ref wc) == 0) return 1;

            uint dpi = 96;
            try { dpi = Native.GetDpiForSystem(); } catch { }
            int w = (int)(1500 * dpi / 96), h = (int)(900 * dpi / 96);

            hwnd = Native.CreateWindowExW(0, ClassName, "WLF Scout", Native.WS_OVERLAPPEDWINDOW,
                Native.CW_USEDEFAULT, Native.CW_USEDEFAULT, w, h, IntPtr.Zero, IntPtr.Zero, hInst, IntPtr.Zero);
            if (hwnd == IntPtr.Zero) return 1;

            try { int on = 1; Native.DwmSetWindowAttribute(hwnd, 20, ref on, 4); } catch { }
            Native.ShowWindow(hwnd, 1);
            Native.UpdateWindow(hwnd);

            ui = new UiContext(hwnd);
            SynchronizationContext.SetSynchronizationContext(ui);
            ui.Post(async _ => await InitWebViewAsync(), null);

            while (Native.GetMessageW(out var msg, IntPtr.Zero, 0, 0) > 0)
            {
                Native.TranslateMessage(ref msg);
                Native.DispatchMessageW(ref msg);
            }
            return 0;
        }

        static IntPtr LoadIcon()
        {
            try
            {
                string p = Path.Combine(AppContext.BaseDirectory, "icon.ico");
                return Native.LoadImageW(IntPtr.Zero, p, 1, 0, 0, 0x10 | 0x40);
            }
            catch { return IntPtr.Zero; }
        }

        static async Task InitWebViewAsync()
        {
            try
            {
                string dataDir = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "WLF Scout");
                var env = await CoreWebView2Environment.CreateAsync(null, dataDir);
                controller = await env.CreateCoreWebView2ControllerAsync(hwnd);
            }
            catch (WebView2RuntimeNotFoundException)
            {
                int r = Native.MessageBoxW(hwnd,
                    "Bu uygulama için Microsoft Edge WebView2 bileşeni gerekiyor.\n\n" +
                    "İndirme sayfası açılsın mı? Kurduktan sonra WLF Scout'u tekrar açın.",
                    "WLF Scout", 0x4 | 0x40);
                if (r == 6)
                    Process.Start(new ProcessStartInfo("https://developer.microsoft.com/microsoft-edge/webview2/") { UseShellExecute = true });
                Native.DestroyWindow(hwnd);
                return;
            }
            catch (Exception ex)
            {
                Native.MessageBoxW(hwnd, "Uygulama başlatılamadı:\n" + ex.Message, "WLF Scout", 0x10);
                Native.DestroyWindow(hwnd);
                return;
            }

            controller.DefaultBackgroundColor = Color.FromArgb(255, 15, 18, 22);
            Resize();
            controller.IsVisible = true;
            controller.MoveFocus(CoreWebView2MoveFocusReason.Programmatic);

            core = controller.CoreWebView2;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.AddWebResourceRequestedFilter(Host + "*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += OnRequest;
            core.NewWindowRequested += (s, e) => e.Handled = true;
            core.Navigate(Host);
        }

        static void Resize()
        {
            if (controller == null) return;
            Native.GetClientRect(hwnd, out var rc);
            controller.Bounds = new Rectangle(0, 0, rc.Right - rc.Left, rc.Bottom - rc.Top);
        }

        static async void OnRequest(object sender, CoreWebView2WebResourceRequestedEventArgs e)
        {
            var deferral = e.GetDeferral();
            try
            {
                string path = new Uri(e.Request.Uri).AbsolutePath;
                switch (path)
                {
                    case "/info":
                        string json;
                        var fi = new FileInfo(SavePath);
                        if (fi.Exists)
                        {
                            long ms = new DateTimeOffset(fi.LastWriteTimeUtc).ToUnixTimeMilliseconds();
                            json = "{\"exists\":true,\"mtime\":" + ms + ",\"size\":" + fi.Length + "}";
                        }
                        else json = "{\"exists\":false}";
                        Respond(e, 200, Encoding.UTF8.GetBytes(json), "application/json");
                        break;
                    case "/save":
                        // Oyun dosyayi acik tutuyor olabilir: paylasimli modda, salt okunur ac.
                        byte[] data = await Task.Run(() =>
                        {
                            using var fs = new FileStream(SavePath, FileMode.Open, FileAccess.Read,
                                FileShare.ReadWrite | FileShare.Delete);
                            using var mem = new MemoryStream();
                            fs.CopyTo(mem);
                            return mem.ToArray();
                        });
                        Respond(e, 200, data, "application/octet-stream");
                        break;
                    default:
                        ServeStatic(e, path);
                        break;
                }
            }
            catch (Exception ex)
            {
                Respond(e, 500, Encoding.UTF8.GetBytes(ex.Message), "text/plain");
            }
            finally
            {
                deferral.Complete();
            }
        }

        static void Respond(CoreWebView2WebResourceRequestedEventArgs e, int code, byte[] body, string type)
        {
            string headers = "Content-Type: " + type + "\nCache-Control: no-store";
            e.Response = core.Environment.CreateWebResourceResponse(
                new MemoryStream(body), code, code == 200 ? "OK" : "Error", headers);
        }

        // Arayuz dosyalari kurulum klasorundeki "ui" klasorunden okunur.
        static readonly string UiDir = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "ui"));

        static void ServeStatic(CoreWebView2WebResourceRequestedEventArgs e, string path)
        {
            string rel = path == "/" ? "index.html" : Uri.UnescapeDataString(path.TrimStart('/'));
            string full = Path.GetFullPath(Path.Combine(UiDir, rel));
            if (!full.StartsWith(UiDir + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase) || !File.Exists(full))
            {
                Respond(e, 404, Encoding.UTF8.GetBytes("not found"), "text/plain");
                return;
            }
            string type = Path.GetExtension(full).ToLowerInvariant() switch
            {
                ".html" => "text/html; charset=utf-8",
                ".css" => "text/css; charset=utf-8",
                ".js" => "text/javascript; charset=utf-8",
                ".json" => "application/json",
                ".svg" => "image/svg+xml",
                ".png" => "image/png",
                ".ico" => "image/x-icon",
                ".woff2" => "font/woff2",
                _ => "application/octet-stream",
            };
            Respond(e, 200, File.ReadAllBytes(full), type);
        }

        static IntPtr WndProc(IntPtr h, uint msg, IntPtr wParam, IntPtr lParam)
        {
            switch (msg)
            {
                case Native.WM_SIZE:
                    Resize();
                    return IntPtr.Zero;
                case Native.WM_MOVE:
                    controller?.NotifyParentWindowPositionChanged();
                    return IntPtr.Zero;
                case Native.WM_SETFOCUS:
                    controller?.MoveFocus(CoreWebView2MoveFocusReason.Programmatic);
                    return IntPtr.Zero;
                case Native.WM_GETMINMAXINFO:
                    unsafe
                    {
                        var mmi = (Native.MINMAXINFO*)lParam;
                        mmi->ptMinTrackSize.X = 900;
                        mmi->ptMinTrackSize.Y = 500;
                    }
                    return IntPtr.Zero;
                case WM_APP_RUN:
                    ui?.Drain();
                    return IntPtr.Zero;
                case Native.WM_DESTROY:
                    try { controller?.Close(); } catch { }
                    Native.PostQuitMessage(0);
                    return IntPtr.Zero;
            }
            return Native.DefWindowProcW(h, msg, wParam, lParam);
        }

        // async/await devamlarini pencere (UI) is parcaciginda calistirir.
        sealed class UiContext : SynchronizationContext
        {
            readonly IntPtr target;
            readonly ConcurrentQueue<(SendOrPostCallback, object)> queue = new();
            public UiContext(IntPtr target) { this.target = target; }
            public override void Post(SendOrPostCallback d, object state)
            {
                queue.Enqueue((d, state));
                Native.PostMessageW(target, WM_APP_RUN, IntPtr.Zero, IntPtr.Zero);
            }
            public override void Send(SendOrPostCallback d, object state) => d(state);
            public override SynchronizationContext CreateCopy() => this;
            public void Drain()
            {
                while (queue.TryDequeue(out var item)) item.Item1(item.Item2);
            }
        }
    }

    static class Native
    {
        public const uint WM_DESTROY = 0x0002, WM_MOVE = 0x0003, WM_SIZE = 0x0005, WM_SETFOCUS = 0x0007,
            WM_GETMINMAXINFO = 0x0024, WM_APP = 0x8000;
        public const uint WS_OVERLAPPEDWINDOW = 0x00CF0000;
        public const int CW_USEDEFAULT = unchecked((int)0x80000000);

        public delegate IntPtr WndProc(IntPtr hWnd, uint msg, IntPtr wParam, IntPtr lParam);

        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        public struct WNDCLASSEX
        {
            public uint cbSize, style;
            public IntPtr lpfnWndProc;
            public int cbClsExtra, cbWndExtra;
            public IntPtr hInstance, hIcon, hCursor, hbrBackground;
            public string lpszMenuName, lpszClassName;
            public IntPtr hIconSm;
        }
        [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; }
        [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
        [StructLayout(LayoutKind.Sequential)]
        public struct MSG { public IntPtr hwnd; public uint message; public IntPtr wParam, lParam; public uint time; public POINT pt; }
        [StructLayout(LayoutKind.Sequential)]
        public struct MINMAXINFO { public POINT ptReserved, ptMaxSize, ptMaxPosition, ptMinTrackSize, ptMaxTrackSize; }

        [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern ushort RegisterClassExW(ref WNDCLASSEX wc);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        public static extern IntPtr CreateWindowExW(uint exStyle, string cls, string title, uint style, int x, int y, int w, int h,
            IntPtr parent, IntPtr menu, IntPtr inst, IntPtr param);
        [DllImport("user32.dll")] public static extern IntPtr DefWindowProcW(IntPtr h, uint msg, IntPtr w, IntPtr l);
        [DllImport("user32.dll")] public static extern int GetMessageW(out MSG msg, IntPtr h, uint min, uint max);
        [DllImport("user32.dll")] public static extern bool TranslateMessage(ref MSG msg);
        [DllImport("user32.dll")] public static extern IntPtr DispatchMessageW(ref MSG msg);
        [DllImport("user32.dll")] public static extern bool PostMessageW(IntPtr h, uint msg, IntPtr w, IntPtr l);
        [DllImport("user32.dll")] public static extern void PostQuitMessage(int code);
        [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int cmd);
        [DllImport("user32.dll")] public static extern bool UpdateWindow(IntPtr h);
        [DllImport("user32.dll")] public static extern bool DestroyWindow(IntPtr h);
        [DllImport("user32.dll")] public static extern bool GetClientRect(IntPtr h, out RECT rc);
        [DllImport("user32.dll")] public static extern IntPtr LoadCursorW(IntPtr inst, IntPtr name);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        public static extern IntPtr LoadImageW(IntPtr inst, string name, uint type, int cx, int cy, uint flags);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int MessageBoxW(IntPtr h, string text, string caption, uint type);
        [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr ctx);
        [DllImport("user32.dll")] public static extern uint GetDpiForSystem();
        [DllImport("gdi32.dll")] public static extern IntPtr CreateSolidBrush(uint color);
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr GetModuleHandleW(string name);
        [DllImport("dwmapi.dll")] public static extern int DwmSetWindowAttribute(IntPtr h, int attr, ref int value, int size);
    }
}
