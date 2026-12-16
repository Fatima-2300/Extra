const net = require("net");
const readline = require("readline");

const socket = net.connect(5000, "localhost");
socket.on("data", data => {
    const respuesta = JSON.parse(data.toString());
    console.log("Respuesta:", respuesta.resultado || respuesta.error);
});

const teclado = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

teclado.on("line", id => {
    socket.write(JSON.stringify({ metodo: "obtenerPersonaje", parametros: [id]}));
});

socket.on("connect", () => {
    console.log("Escoge un número del 1 al 826 para ver el personaje de Rick and Morty");
});

socket.on("error", error => {
    console.log("Error de conexion: ", error.message);
});