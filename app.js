/**
 * ⚡⚡⚡ DECLARAMOS LAS LIBRERIAS y CONSTANTES A USAR! ⚡⚡⚡
 */
require('dotenv').config()
const fs = require('fs');
const express = require('express');
const cors = require('cors')
const qrcode = require('qrcode-terminal');
const qr = require('qrcode');
const { Client } = require('whatsapp-web.js');
const mysqlConnection = require('./config/mysql')
const { middlewareClient } = require('./middleware/client')
const { generateImage, cleanNumber, checkEnvFile, createClient, isValidNumber } = require('./controllers/handle')
const { connectionReady, connectionLost } = require('./controllers/connection')
const { saveMedia } = require('./controllers/save')
const { getMessages, responseMessages, bothResponse } = require('./controllers/flows')
const { sendMedia, sendMessage, lastTrigger, sendMessageButton, readChat, dateLastMessage,countMessages } = require('./controllers/send')
const app = express();
app.use(cors())
app.use(express.json())
const MULTI_DEVICE = process.env.MULTI_DEVICE || 'true';
const http = require('http');
const server = http.createServer(app);
const { Server } = require("socket.io");
const io = new Server(server);
const port = process.env.PORT || 3000
const SESSION_FILE_PATH = './session.json';
var client;
var sessionData;
var qrCode;// sacarlo de aca
var lastStatus;
var socket;

const corsOpts = {
    origin: '*',
  
    methods: [
      'GET',
      'POST',
    ],
  
    allowedHeaders: [
      'Content-Type',
    ],
  };
  
app.use(cors(corsOpts));
app.use('/', require('./routes/web'))
app.set('views', __dirname + '/views');
app.use(express.static(__dirname + "/public"));


io.on('connection', (socketConnection) => {
    socket=socketConnection;
    emitEventSocket('initialData',{qrCode:qrCode,lastStatus:lastStatus})
    socket.on("disconnect", () => {
     
    });
});

const emitEventSocket = async (event, data) => {
    if(socket!= undefined){
      socket.emit(event,data);
    }
 }

/**
 * Escuchamos cuando entre un mensaje
 */
const listenMessage = () => client.on('message', async msg => {
    const { from, body, hasMedia } = msg;

    if(!isValidNumber(from)){
        return
    }

    if (from === 'status@broadcast') {
        return
    }
    message = body.toLowerCase();

    const number = cleanNumber(from)
    
    //mensaje del cliente
    await readChat(number, message, null , true)

    /**
     * Guardamos el archivo multimedia que envia
     */
    if (process.env.SAVE_MEDIA && hasMedia) {
        const media = await msg.downloadMedia();
        saveMedia(media);
    }

    /**
     * Si estas usando dialogflow solo manejamos una funcion todo es IA
     */

    if (process.env.DATABASE === 'dialogflow') {
        if(!message.length) return;
        const response = await bothResponse(message);
        await sendMessage(client, from, response.replyMessage);
        if (response.media) {
            sendMedia(client, from, response.media);
        }
        return
    }

    //cantidad de mensajes
    const countMessage = await countMessages(from);
    //fecha ultimo mensaje
    const lastMessage = await dateLastMessage(from);

    if(countMessage == 0 || (lastMessage/1000/60) > process.env.MINUTS_WELCOME_MESSAGE){
        const response = await responseMessages('WELCOME')
        await sendMessage(client, from, response.replyMessage);
        return
    }

    /**
    * Ver si viene de un paso anterior
    * Aqui podemos ir agregando más pasos
    * a tu gusto!
    */

    const lastStep = await lastTrigger(from) || null;
    if (lastStep) {
        const response = await responseMessages(lastStep)
        await sendMessage(client, from, response.replyMessage);
    }
    
    /**
     * Respondemos al primero paso si encuentra palabras clave
     */
    const step = await getMessages(message);

    if (step) {
        const response = await responseMessages(step);

        /**
         * Si quieres enviar botones
         */

        await sendMessage(client, from, response.replyMessage, response.trigger);

        if(response.hasOwnProperty('actions')){
            const { actions } = response;
            await sendMessageButton(client, from, null, actions);
            return
        }

        if (!response.delay && response.media) {
            sendMedia(client, from, response.media);
        }
        if (response.delay && response.media) {
            setTimeout(() => {
                sendMedia(client, from, response.media);
            }, response.delay)
        }
        return
    }

    //Si quieres tener un mensaje por defecto
    if (process.env.DEFAULT_MESSAGE === 'true') {
        const response = await responseMessages('DEFAULT')
        await sendMessage(client, from, response.replyMessage, response.trigger);

        /**
         * Si quieres enviar botones
         */
        if(response.hasOwnProperty('actions')){
            const { actions } = response;
            await sendMessageButton(client, from, null, actions);
        }
        return
    }
});

/**
 * Revisamos si tenemos credenciales guardadas para inciar sessio
 * este paso evita volver a escanear el QRCODE
 */
const withSession = () => {
    emitEventSocket('showLoading');
    console.log(`Validando session con Whatsapp...`)
    sessionData = require(SESSION_FILE_PATH);
    client = new Client(createClient(sessionData,true));

    client.on('ready', () => {
        emitEventSocket('readyClient');
        connectionReady()
        listenMessage()
    });

    client.on('auth_failure', () => connectionLost())

    client.initialize();
}

/**
 * Generamos un QRCODE para iniciar sesion
 */
const withOutSession = () => {
    emitEventSocket('showLoading');
    console.log('No tenemos session guardada');

    client = new Client(createClient());

    client.on('change_state',( state )=>{
        if(state == 'PAIRING'){ emitEventSocket('showLoading'); };
    });

    client.on('qr', qrGenerate => {
        qrcode.generate(qrGenerate, { small: true });
        qrclient = qrGenerate;
        qr.toDataURL(qrclient, (err, src) => {
            if (err) res.send("Error occured");
            qrCode = src;
            lastStatus = 'codeQrClient';
            emitEventSocket('codeQrClient',src);
        });
    });

    client.on('ready', (a) => {
        connectionReady()
        listenMessage()
        emitEventSocket('readyClient');

        // socketEvents.sendStatus(client)
    });

    client.on('auth_failure', (e) => {
        if (fs.existsSync(SESSION_FILE_PATH)) {
            fs.unlinkSync(SESSION_FILE_PATH)
            client = null;
            withOutSession()
        }
        console.log('** Error de autentificacion vuelve a generar el QRCODE **');
    });

    client.on('authenticated', (session) => {
        sessionData = session;
        if(sessionData){
            fs.writeFile(SESSION_FILE_PATH, JSON.stringify(session), function (err) {
                if (err) {
                    console.log(`Ocurrio un error con el archivo: `, err);
                }
            });
        }
    });

    client.initialize();
    
}


/**
 * Revisamos si existe archivo con credenciales!
 */
(fs.existsSync(SESSION_FILE_PATH) && MULTI_DEVICE === 'false') ? withSession() : withOutSession();

/**
 * Verificamos si tienes un gesto de db
 */

if (process.env.DATABASE === 'mysql') {
    mysqlConnection.connect()
}

server.listen(port, () => {
    console.log(`El server esta listo por el puerto ${port}`);
})
checkEnvFile();

