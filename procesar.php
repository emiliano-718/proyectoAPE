<?php
header("Content-Type: application/json; charset=utf-8");

// Solo se acepta el método POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(
        ["ok" => false, "mensaje" => "Método no permitido."],
        JSON_UNESCAPED_UNICODE
    );
    exit;
}

// Recibir los datos y limpiar espacios al inicio y al final
$nombre  = trim($_POST["nombre"]  ?? "");
$correo  = trim($_POST["correo"]  ?? "");
$mensaje = trim($_POST["mensaje"] ?? "");

// Validaciones: cada error se guarda con el nombre de su campo
$errores = [];

if (mb_strlen($nombre) < 3) {
    $errores["nombre"] = "El nombre debe tener al menos 3 caracteres.";
}

if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    $errores["correo"] = "El correo no tiene un formato válido.";
}

if (mb_strlen($mensaje) < 10) {
    $errores["mensaje"] = "El mensaje debe tener al menos 10 caracteres.";
}

// Si hay errores, se responde con código 422 y la lista de errores
if (!empty($errores)) {
    http_response_code(422);
    echo json_encode(
        ["ok" => false, "mensaje" => "Hay errores en el formulario.", "errores" => $errores],
        JSON_UNESCAPED_UNICODE
    );
    exit;
}

// Todo correcto (aquí podrías guardar en una base de datos o enviar un correo)
echo json_encode(
    ["ok" => true, "mensaje" => "¡Gracias, " . $nombre . "! Tu mensaje fue recibido."],
    JSON_UNESCAPED_UNICODE
);