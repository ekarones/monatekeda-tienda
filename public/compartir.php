<?php
/*
 * Vista previa de un producto al compartir su enlace (WhatsApp, Facebook, Telegram…).
 *
 * Esos servicios no ejecutan JavaScript, así que no pueden leer la ficha de la tienda.
 * .htaccess envía aquí SOLO a sus robots cuando piden /producto/{slug}[?v={variación}];
 * las personas y Google siguen recibiendo la tienda normal.
 *
 * Si algo falla (API caída, producto inexistente) responde index.html: vista previa general.
 */

const TIMEOUT = 4; // segundos por consulta: los robots no esperan mucho más

header('Content-Type: text/html; charset=utf-8');
// Que ninguna caché intermedia entregue esta versión a un visitante
header('Cache-Control: private, no-store');
header('Vary: User-Agent');

$index = (string) @file_get_contents(__DIR__ . '/index.html');

function general(string $index): void
{
    echo $index;
    exit;
}

function pedir(string $url): ?array
{
    if (!function_exists('curl_init')) {
        return null;
    }
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => TIMEOUT,
        CURLOPT_HTTPHEADER => ['Accept: application/json'],
    ]);
    $body = curl_exec($ch);
    $ok = curl_getinfo($ch, CURLINFO_HTTP_CODE) === 200;
    $json = $ok ? json_decode((string) $body, true) : null;
    return isset($json['data']) && is_array($json['data']) ? $json['data'] : null;
}

/** Foto destacada. Se usa la versión de 600 px: WhatsApp descarta las que pesan más de ~600 KB. */
function foto(array $item): ?string
{
    foreach ($item['images'] ?? [] as $img) {
        if (!empty($img['is_featured'])) {
            return $img['thumb_url'] ?? $img['url'] ?? null;
        }
    }
    return $item['image_thumb_url'] ?? $item['image_url'] ?? null;
}

/** Texto plano en una línea: sin markdown, emojis ni espacios repetidos. */
function limpio(?string $s): string
{
    $s = preg_replace('/[*_#>`]|[\x{1F000}-\x{1FAFF}\x{2600}-\x{27BF}\x{FE0F}\x{200D}]/u', '', strip_tags((string) $s));
    return trim((string) preg_replace('/\s+/u', ' ', (string) $s));
}

function corto(string $s, int $max): string
{
    return preg_match('/^.{' . $max . '}./us', $s) ? preg_replace('/^(.{1,' . ($max - 1) . '})\b.*$/us', '$1', $s) . '…' : $s;
}

$slug = $_GET['slug'] ?? '';
if (!is_string($slug) || !preg_match('/^[A-Za-z0-9._-]{1,200}$/', $slug)) {
    general($index);
}
$v = filter_var($_GET['v'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

// La dirección de la API y la del sitio salen de los archivos de la tienda: nada que configurar aquí
$config = (string) @file_get_contents(__DIR__ . '/config.js');
if (
    !preg_match('~^\s*apiBaseUrl:\s*[\'"](https?://[^\'"]+)~m', $config, $api) ||
    !preg_match('~property="og:url"\s+content="([^"]+)"~', $index, $site)
) {
    general($index);
}
$api = rtrim($api[1], '/');
$site = rtrim($site[1], '/') . '/';

$p = pedir("$api/products/$slug");
if (!$p) {
    general($index);
}

$titulo = limpio($p['name'] ?? '');
$url = "{$site}producto/$slug";
$imagen = foto($p);
$texto = limpio($p['short_description'] ?? '');

if ($v) {
    foreach (pedir("$api/products/$slug/variations") ?? [] as $x) {
        if ((int) ($x['id'] ?? 0) !== $v) {
            continue;
        }
        $valores = array_filter(array_map(fn ($a) => limpio($a['value'] ?? ''), $x['attributes'] ?? []));
        $titulo .= $valores ? ' – ' . implode(' · ', $valores) : '';
        $url .= "?v=$v";
        $imagen = foto($x) ?? $imagen;
        $texto = limpio($x['description'] ?? '') ?: $texto;
        break;
    }
}

if ($texto === '' || $texto === $titulo) {
    $categoria = limpio($p['category']['name'] ?? '');
    $texto = ($categoria ? "$categoria. " : '') . 'Artesanía peruana hecha a mano. Pídela por WhatsApp.';
}

$h = fn (string $s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
$titulo = $h($titulo);
$texto = $h(corto($texto, 160));
$url = $h($url);
$imagen = $h($imagen ?? "{$site}og-imagen.jpg");
?>
<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title><?= $titulo ?> · Monatekeda</title>
<meta name="description" content="<?= $texto ?>">
<link rel="canonical" href="<?= $url ?>">
<meta property="og:type" content="product">
<meta property="og:site_name" content="Monatekeda">
<meta property="og:locale" content="es_PE">
<meta property="og:url" content="<?= $url ?>">
<meta property="og:title" content="<?= $titulo ?>">
<meta property="og:description" content="<?= $texto ?>">
<meta property="og:image" content="<?= $imagen ?>">
<meta property="og:image:alt" content="<?= $titulo ?>">
<meta name="twitter:card" content="summary_large_image">
</head>
<body>
<h1><?= $titulo ?></h1>
<p><?= $texto ?></p>
<img src="<?= $imagen ?>" alt="<?= $titulo ?>">
</body>
</html>
