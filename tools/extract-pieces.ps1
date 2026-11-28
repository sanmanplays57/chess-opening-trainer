# Cuts the 12 piece sprites out of assets/source-board.png (the user's board photo, 801x801,
# 100 px squares, starting position) and writes transparent PNGs to assets/pieces/.
#
# Method: flood-fill the square colour inward from the tile border (the dark outline of every
# piece stops the fill), then un-blend the anti-aliased rim against the known square colour so
# the sprite edges stay smooth on any background.
#
# Usage:  powershell -File tools/extract-pieces.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class PieceCutter
{
    static int[] Pixels(Bitmap bmp)
    {
        var data = bmp.LockBits(new Rectangle(0, 0, bmp.Width, bmp.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        var px = new int[bmp.Width * bmp.Height];
        Marshal.Copy(data.Scan0, px, 0, px.Length);
        bmp.UnlockBits(data);
        return px;
    }

    public static void Cut(string src, string dst, int x0, int y0, int n, int tol, int oR, int oG, int oB)
    {
        using (var bmp = new Bitmap(src))
        {
            int W = bmp.Width;
            int[] px = Pixels(bmp);
            var tile = new int[n * n];
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                    tile[y * n + x] = px[(y0 + y) * W + (x0 + x)];

            int bg = tile[5 * n + 5];
            int bR = (bg >> 16) & 255, bG = (bg >> 8) & 255, bB = bg & 255;
            Func<int, bool> nearBg = c =>
            {
                int dr = ((c >> 16) & 255) - bR, dg = ((c >> 8) & 255) - bG, db = (c & 255) - bB;
                return dr * dr + dg * dg + db * db <= tol * tol;
            };

            var isBg = new bool[n * n];
            var q = new Queue<int>();
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    bool ring = x < 2 || y < 2 || x >= n - 2 || y >= n - 2;
                    int i = y * n + x;
                    if (ring) { isBg[i] = true; q.Enqueue(i); }
                }
            int[] dx = { 1, -1, 0, 0 }, dy = { 0, 0, 1, -1 };
            while (q.Count > 0)
            {
                int i = q.Dequeue(), x = i % n, y = i / n;
                for (int k = 0; k < 4; k++)
                {
                    int nx = x + dx[k], ny = y + dy[k];
                    if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
                    int j = ny * n + nx;
                    if (!isBg[j] && nearBg(tile[j])) { isBg[j] = true; q.Enqueue(j); }
                }
            }

            // distance (in px, chessboard metric, capped at 3) from the background region
            var dist = new int[n * n];
            for (int i = 0; i < n * n; i++) dist[i] = isBg[i] ? 0 : 99;
            for (int pass = 1; pass <= 3; pass++)
                for (int y = 0; y < n; y++)
                    for (int x = 0; x < n; x++)
                    {
                        int i = y * n + x;
                        if (dist[i] != 99) continue;
                        for (int yy = Math.Max(0, y - 1); yy <= Math.Min(n - 1, y + 1); yy++)
                            for (int xx = Math.Max(0, x - 1); xx <= Math.Min(n - 1, x + 1); xx++)
                                if (dist[yy * n + xx] == pass - 1) dist[i] = pass;
                    }

            double vR = oR - bR, vG = oG - bG, vB = oB - bB, vv = vR * vR + vG * vG + vB * vB;
            var outPx = new int[n * n];
            for (int i = 0; i < n * n; i++)
            {
                int c = tile[i];
                if (isBg[i]) { outPx[i] = 0; continue; }
                int r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
                if (dist[i] <= 2)
                {
                    double a = ((r - bR) * vR + (g - bG) * vG + (b - bB) * vB) / vv;
                    if (a < 0.04) { outPx[i] = 0; continue; }
                    if (a < 0.97)
                    {
                        int fr = Clamp((r - (1 - a) * bR) / a), fg = Clamp((g - (1 - a) * bG) / a), fb = Clamp((b - (1 - a) * bB) / a);
                        int alpha = Clamp(a * 255);
                        outPx[i] = (alpha << 24) | (fr << 16) | (fg << 8) | fb;
                        continue;
                    }
                }
                outPx[i] = (255 << 24) | (r << 16) | (g << 8) | b;
            }

            using (var o = new Bitmap(n, n, PixelFormat.Format32bppArgb))
            {
                var data = o.LockBits(new Rectangle(0, 0, n, n), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
                Marshal.Copy(outPx, 0, data.Scan0, outPx.Length);
                o.UnlockBits(data);
                o.Save(dst, ImageFormat.Png);
            }
        }
    }

    static int Clamp(double v) { return v < 0 ? 0 : v > 255 ? 255 : (int)Math.Round(v); }

    // Preview sheet: every sprite on a light square, a dark square and magenta, to check edges.
    public static void Preview(string[] files, string dst)
    {
        int n = 100;
        using (var sheet = new Bitmap(n * files.Length, n * 3, PixelFormat.Format32bppArgb))
        using (var g = Graphics.FromImage(sheet))
        {
            Color[] grounds = { Color.FromArgb(235, 236, 208), Color.FromArgb(119, 149, 86), Color.FromArgb(255, 0, 255) };
            for (int row = 0; row < 3; row++)
            {
                using (var br = new SolidBrush(grounds[row])) g.FillRectangle(br, 0, row * n, sheet.Width, n);
                for (int k = 0; k < files.Length; k++)
                    using (var img = Image.FromFile(files[k])) g.DrawImage(img, k * n, row * n, n, n);
            }
            sheet.Save(dst, ImageFormat.Png);
        }
    }
}
'@

$src = Join-Path $root 'assets\source-board.png'
$outDir = Join-Path $root 'assets\pieces'
# piece code -> (file index, rank row from top) of its starting square in the photo
$map = [ordered]@{
    bR = 0, 0; bN = 1, 0; bB = 2, 0; bQ = 3, 0; bK = 4, 0; bP = 0, 1
    wR = 0, 7; wN = 1, 7; wB = 2, 7; wQ = 3, 7; wK = 4, 7; wP = 0, 6
}
$files = @()
foreach ($code in $map.Keys) {
    $col, $row = $map[$code]
    if ($code[0] -eq 'b') { $o = 26, 26, 26 } else { $o = 51, 51, 51 }
    $dst = Join-Path $outDir "$code.png"
    [PieceCutter]::Cut($src, $dst, $col * 100, $row * 100, 100, 24, $o[0], $o[1], $o[2])
    $files += $dst
}
$preview = Join-Path $root 'tools\pieces-preview.png'
[PieceCutter]::Preview([string[]]$files, $preview)
Get-ChildItem $outDir | Select-Object Name, Length | Format-Table -AutoSize | Out-String
"STATUS: OK"
