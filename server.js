console.log("🟣 EJECUTANDO ESTE ARCHIVO: server.js");

const express = require("express");
const cors = require("cors");
const sql = require("mssql");

const app = express();
app.use(cors());
app.use(express.json());

// Configuración de SQL Server
const dbConfig = {
    user: "Paula_MDP",
    password: "paulaas",
    database: "VeterinariaDB",
    server: "localhost",
    options: {
        trustServerCertificate: true
    }
};

// Ruta de prueba
app.get("/", (req, res) => {
    res.send("API MyDailyPet funcionando 🚀");
});

// 👉 REGISTRO DE USUARIO
app.post("/signup", async (req, res) => {

    // 🟣 MOSTRAR LO QUE LLEGA DESDE THUNDER CLIENT
    console.log("BODY RECIBIDO:", req.body);

    const { nombre, correo, numTelefono, password } = req.body;

    try {
        let pool = await sql.connect(dbConfig);

        // 🟡 MOSTRAR A QUÉ BASE SE CONECTÓ SQL SERVER REALMENTE
        let result = await pool.request().query("SELECT DB_NAME() AS BaseActual");
        console.log("BASE ACTUAL:", result.recordset);

        // 🟢 INSERT CORRECTO
        await pool.request()
            .input("nombre", sql.VarChar, nombre)
            .input("correo", sql.VarChar, correo)
            .input("numTelefono", sql.VarChar, numTelefono)
            .input("password", sql.VarChar, password)
            .query("INSERT INTO Usuarios (Nombre, Correo, Num_telefono, Password) VALUES (@nombre, @correo, @numTelefono, @password)");

        res.json({ ok: true, message: "Usuario registrado correctamente" });

    } catch (error) {
        console.error("ERROR SQL:", error);
        res.status(500).json({ ok: false, error: error.message });
    }
});

// 👉 LOGIN DE USUARIO
app.post("/login", async (req, res) => {
    const { correo, password } = req.body;

    try {
        let pool = await sql.connect(dbConfig);

        let result = await pool.request()
            .input("correo", sql.VarChar, correo)
            .input("password", sql.VarChar, password)
            .query("SELECT * FROM Usuarios WHERE Correo = @correo AND Password = @password");

        if (result.recordset.length > 0) {
            res.json({
                ok: true,
                message: "Login exitoso",
                user: result.recordset[0]
            });
        } else {
            res.json({
                ok: false,
                message: "Credenciales incorrectas"
            });
        }

    } catch (error) {
        console.error("ERROR SQL:", error);
        res.status(500).json({ ok: false, error: error.message });
    }
});

// Iniciar servidor
app.listen(3000, () => {
    console.log("Servidor corriendo en http://localhost:3000");
});
