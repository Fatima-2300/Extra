const net = require("net");
const https = require("https");

function consultarApi(url) {
    return new Promise((resolve, reject) => {
        https.get(url, res => {
            if (res.statusCode !== 200) {
                res.resume();
                reject(new Error(`Error HTTP: ${res.statusCode}`));
                return;
            }

            (async () => {
                try {
                    let cuerpo = "";
                    for await (const parte of res) {
                        cuerpo = cuerpo + parte.toString();
                    }
                    resolve(JSON.parse(cuerpo));
                } catch (error) {
                    reject(error);
                }
            })();
        }).on("error", reject);
    });
}

const metodos = {
    async obtenerPersonaje(id) {
        const numero = Number(id);
        if (!Number.isInteger(numero) || numero <= 0) {
            throw new Error("ID inválido");
        }

        const datos = await consultarApi(`https://rickandmortyapi.com/api/character/${numero}`);
        return {
            nombre: datos.name,
            estado: datos.status,
            especie: datos.species,
            origen: datos.origin.name
        };
    }
};

net.createServer(socket => {
    console.log("Cliente conectado");

    socket.on("data", async data => {
        try {
            const { metodo, parametros = [] } = JSON.parse(data.toString());
            console.log("Invocando:", metodo, parametros);

            if (typeof metodos[metodo] !== "function") {
                throw new Error(`Método no existe: ${metodo}`);
            }

            const args = Array.isArray(parametros) ? parametros : [];
            const resultado = await metodos[metodo](...args);

            socket.write(JSON.stringify({ resultado }));
            console.log("Personaje enviado:", resultado.nombre);
        } catch (error) {
            socket.write(JSON.stringify({ error: error.message }));
            console.log("Error:", error.message);
        }
    });

    socket.on("close", () => console.log("Cliente desconectado"));
    socket.on("error", error => console.log("Error del cliente:", error.message));
}).listen(5000);

console.log("Servidor iniciado en puerto 5000");