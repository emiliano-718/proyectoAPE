<?php
header("Content-Type: application/json; charset=utf-8");

$datos = [
    "El primer Gran Premio del campeonato mundial se disputó en Silverstone en 1950.",
    "Un cambio de neumáticos en boxes puede durar menos de 3 segundos.",
    "El circuito de Mónaco es uno de los más estrechos y lentos del calendario.",
    "Los monoplazas modernos pueden superar los 300 km/h.",
    "Ferrari es la única escudería que ha participado en todas las temporadas desde 1950."
];

shuffle($datos);

echo json_encode(
    ["ok" => true, "datos" => array_slice($datos, 0, 3)],
    JSON_UNESCAPED_UNICODE
);