/**
 * ⚡⚡⚡ DECLARAMOS LAS LIBRERIAS y CONSTANTES A USAR! ⚡⚡⚡
 */
const fs = require('fs');
const mimeDb = require('mime-db')
const express = require('express');
const moment = require('moment');
const qrcode = require('qrcode-terminal');
const qr = require('qrcode');
const { Client, MessageMedia } = require('whatsapp-web.js');
const flow = require('./flow/steps.json')
const messages = require('./flow/messages.json');
const app = express();
app.use(express.urlencoded({ extended: true }))
const SESSION_FILE_PATH = './session.json';
const http = require('http');
const server = http.createServer(app);
const { Server } = require("socket.io");
const { emit } = require('process');
const io = new Server(server);
const path = require('path');
 
const tools = require("./tools.js")

let port = process.env.PORT || 3000
let client;
let sessionData;
let nroCarlaCompostame = "5491158100725@c.us";
let qrCode;
let lastStatus;
let socket;

/**
 * Seattings
 */
app.set('appName', 'Chatbot Compostame');
app.set('views', __dirname + '/views');
app.use(express.static(__dirname + "/public"));


io.on('connection', (socketConnection) => {
    socket=socketConnection;
    emitEventSocket('initialData',{qrCode:qrCode,lastStatus:lastStatus})
    socket.on("disconnect", () => {
     
    });
});





/**
 * Guardamos archivos multimedia que nuestro cliente nos envie!
 * @param {*} media 
 */
const sendNotificationMedia = (media,from) => {
    try{
        const extensionProcess = mimeDb[media.mimetype]
        const ext = extensionProcess.extensions[0];
        const extValidas=["jpeg","pdf","png","jpg"];
        if( extValidas.includes(ext) )
        {
            sendMessage(nroCarlaCompostame, "Se recibio un archivo/imagen a COMPOSTAME.\n Haz click en el link para ir al chat:\n" + "wa.me/+" + from.replace('@c.us', ''));
        }
    }catch(error) {
        console.log("SendNotification ",error)
    }
}

/**
 * Enviamos archivos multimedia a nuestro cliente
 * @param {*} number 
 * @param {*} fileName 
 */
const sendMedia = (number, fileName) => {
    number = number.replace('@c.us', '');
    number = `${number}@c.us`
    const media = MessageMedia.fromFilePath(`./mediaSend/${fileName}`);
    client.sendMessage(number, media);
}

/**
 * Enviamos un mensaje simple (texto) a nuestro cliente
 * @param {*} number 
 */
const sendMessage = (number = null, text = null) => {
    number = number.replace('@c.us', '');
    number = `${number}@c.us`
    const message = text;
    client.sendMessage(number, message);
    try{
        readChatJson(number, message)
    }catch(error) {
        console.log("excel",error)
    }
    console.log('⚡⚡⚡ Enviando mensajes....');
}

/**
 * Escuchamos cuando entre un mensaje
 */
const listenMessage = () => {
    client.on('message', async msg => {
        const { from, to, body , deviceType , type} = msg;
        if (msg.hasMedia) {
            //Esto esta preparado para guardar las imagenes que lleguen
            if (from.toString().length < 27 && !from.includes("status") ) {
                const media = await msg.downloadMedia();
                tools.saveData(from,"Media", "Recibio Archivo",deviceType,type);
                sendNotificationMedia(media,from);
            }
        } else {
            if (from.toString().length < 27 && !from.includes("status")) { // para validar que sea una persona y que no sea un grupo
                pathExcel = `./chats/${from}.json`;
                clientExist = fs.existsSync(pathExcel);
                if (clientExist) {
                   await readLastFileJsonAndResponse(from, body, deviceType, type);
                } else {
                    await greetCustomer(from);
                    await replyAsk(from, body, clientExist, deviceType, type);
                }
            } else {
                console.log("El mensaje que se recibio es proveniente de un grupo")
            }
        }
    });
}


/**
 * Escuchamos cuando entre un mensaje
 */
const listenChanges = () => {

    client.on('disconnected', () => {
        lastStatus = 'otherSessionClient';
        emitEventSocket('otherSessionClient');
    })
}


//Logic answers flow
const replyAsk = (from, answer, clientExist, deviceType, type) => new Promise(() => {
    if(clientExist){
        if(flow.STEP_0.includes(answer.toLowerCase())){
            tools.saveData(from,flow.STEP_0[0], flow.STEP_0[1], deviceType, type);
            sendMessage(from, messages.MENU.join(''));
        }else if(flow.STEP_1.includes(answer.toLowerCase())){
            tools.saveData(from,flow.STEP_1[0], flow.STEP_1[1], deviceType, type);
            sendMessage(from, messages.CONOCER_COMPOSTAME.join(''));
            sendVolverMenu(from);
        }else if(flow.STEP_2.includes(answer.toLowerCase())){
            tools.saveData(from,flow.STEP_2[0], flow.STEP_2[1], deviceType, type);
            sendMedia(from, "catalogo.pdf" );
            sendMessage(from, messages.CATALOGO.join(''));
            sendVolverMenu(from);
        }else if(flow.STEP_3.includes(answer.toLowerCase())){
            tools.saveData(from,flow.STEP_3[0], flow.STEP_3[1], deviceType, type);
            sendMessage(from, messages.COMO_COMPRAR.join(''));
            sendVolverMenu(from);
        }else if(flow.STEP_4.includes(answer.toLowerCase())){
            tools.saveData(from,flow.STEP_4[0], flow.STEP_4[1], deviceType, type);
            sendMessage(from, messages.HACER_PEDIDO.join(''));
        }else if(flow.STEP_5.includes(answer.toLowerCase())){
            tools.saveData(from,flow.STEP_5[0], flow.STEP_5[1], deviceType, type);
            sendMessage(from, messages.FORMAS_DE_PAGO_Y_ENVIOS.join(''));
            setTimeout(() => {
                sendMedia(from, "envios.jpg" );
                sendMessage(from, messages.ENVIOS_MSJ.join(''));
                sendVolverMenu(from);
            }, 1500);
        }else if(flow.STEP_6.includes(answer.toLowerCase())){
            tools.saveData(from,flow.STEP_6[0], flow.STEP_6[1], deviceType, type);
            sendMessage(from, messages.DISTRIBUIR_COMPOSTAME.join(''));
            sendVolverMenu(from);
        }else if(flow.STEP_7.includes(answer.toLowerCase())){
            tools.saveData(from,flow.STEP_7[0], flow.STEP_7[1], deviceType, type);
            sendMessage(from, messages.COMPOSTAR_LOS_ENVASES.join(''));
            sendVolverMenu(from);
        }else if(flow.STEP_8.includes(answer.toLowerCase())){
            tools.saveData(from,flow.STEP_8[0], flow.STEP_8[1], deviceType, type);
            sendMessage(from, messages.PERSONALIZAR_PRODUCTOS.join(''));
            sendVolverMenu(from);
        }else if(flow.STEP_9.includes(answer.toLowerCase())){
            tools.saveData(from,flow.STEP_9[0], flow.STEP_9[1], deviceType, type);
            sendMessage(from, messages.PROBLEMAS.join(''));
        }else if(flow.STEP_10.includes(answer.toLowerCase())){
            tools.saveData(from,flow.STEP_10[0], flow.STEP_10[1], deviceType, type);
            sendMessage(from,  messages.CONTACTAR.join(''));
            sendMessage(nroCarlaCompostame,"Estan intentandon contactar con representante COMPOSTAME\n Haz click en el link para ir al chat: \n"+ "wa.me/+" + from.replace('@c.us', ''));
        }else if(answer.includes(flow.STEP_Wapidelo1[0]) && answer.includes(flow.STEP_Wapidelo1[1])){
            tools.saveData(from,"Recepcion Pedido", flow.STEP_Wapidelo1[0], deviceType, type);
            sendMessage(from, messages.PEDIDO_INFO.join(''));
            sendMessage(from, messages.PEDIDO_INFO2.join(''));
        }else if(flow.STEP_D.includes(answer.toLowerCase())){
            tools.saveData(from,flow.STEP_D[0], flow.STEP_D[1], deviceType, type);
            sendMessage(from, messages.CONTACTAR.join(''));
            sendMessage(nroCarlaCompostame,"Estan intentandon contactar con representante COMPOSTAME\n Haz click en el link para ir al chat: \n"+ "wa.me/+" + from.replace('@c.us', ''));
        }else if(flow.STEP_F.includes(answer.toLowerCase())){
            tools.saveData(from,flow.STEP_F[0], flow.STEP_F[1], deviceType, type);
            sendMessage(from, messages.BOT_EXPERIENCIA.join(''));
        }else if(flow.STEP_A.includes(answer.toLowerCase()) || flow.STEP_B.includes(answer.toLowerCase()) || flow.STEP_C.includes(answer.toLowerCase())){
            if(flow.STEP_A.includes(answer.toLowerCase())){
                tools.saveData(from,flow.STEP_A[1], flow.STEP_A[1], deviceType, type);
            }else if(flow.STEP_B.includes(answer.toLowerCase())){
                tools.saveData(from,flow.STEP_B[1], flow.STEP_B[1], deviceType, type);
            }else{
                tools.saveData(from,flow.STEP_C[1], flow.STEP_C[1], deviceType, type);
            }
            sendMessage(from, messages.OPINION.join(''));
            sendMessage(from, messages.MENU.join('')); 
        }else{
            tools.saveData(from,answer.toLowerCase(), "Sin respuesta", deviceType, type);
            message = ""
        }
    }
    return
})

function sendVolverMenu( from ){
   setTimeout(() => {
        sendMessage(from, messages.VOLVER_MENU.join(''));
    }, 2500); 
}


/**
 * Revisamos si tenemos credenciales guardadas para inciar sessio
 * este paso evita volver a escanear el QRCODE
 */
 const withSession = () => {
    // Si exsite cargamos el archivo con las credenciales
    console.log('Validando session con Whatsapp...');
    sessionData = require(SESSION_FILE_PATH);    
    client = new Client({ puppeteer: { headless: true, args: ['--no-sandbox'],browserWSEndpoint: `ws://localhost:${port}` }, session: sessionData });
    
    client.on('ready', () => {
        console.log('Client is ready!');
        lastStatus = 'readyClient';
        emitEventSocket('readyClient');
        connectionReady();
    });

    

    client.on('auth_failure', () => {
        if (fs.existsSync(SESSION_FILE_PATH)) {
            fs.unlinkSync(SESSION_FILE_PATH)
            client = null;
            withOutSession();
        }
        console.log('** Error de autentificacion vuelve a generar el QRCODE (Borrar el archivo session.json) **');
    })

    client.initialize();
}

/**
 * Generamos un QRCODE para iniciar sesion
 */
const withOutSession = () => {
    console.log('No tenemos session guardada');
    otraSession = false;
    client = new Client({ puppeteer: { headless: true, args: ['--no-sandbox'],browserWSEndpoint: `ws://localhost:${port}` }, userAgent: 'Mozilla/5.0 (Macintosh; iphone Intel Mac OS X 10_14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/72.0.3626.109 Safari/537.36' });
    client.on('change_state',( state )=>{
        console.log(state)
        if(state == 'PAIRING'){ emitEventSocket('showLoading'); };
    });

    client.on('QR_RECEIVED',( state )=>{
        console.log("QR received", state)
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

    client.on('ready', () => {
        console.log('Client is ready!');
        qrCode = null;
        lastStatus = 'readyClient';
        emitEventSocket('readyClient');
        connectionReady();
    });



    client.on('auth_failure', () => {
        if (fs.existsSync(SESSION_FILE_PATH)) {
            fs.unlinkSync(SESSION_FILE_PATH)
            client = null;
            withOutSession()
        }
        console.log('** Error de autentificacion vuelve a generar el QRCODE **');
    })


    client.on('authenticated', (session) => {
        // Guardamos credenciales de de session para usar luego
        sessionData = session;
        fs.writeFile(SESSION_FILE_PATH, JSON.stringify(session), function (err) {
            if (err) {
                console.log(err);
            }
        });
    });
    client.initialize();
}
const connectionReady = () => {
    //readExcel();
    listenMessage();
    listenChanges();
}

const readChatJson = async (number, message) => {
    const pathJson = `./chats/${number}.json`;
    const today = moment().format('MM-DD-YYYY HH:mm ');

    try {
        if (fs.existsSync(pathJson)) {
            fs.writeFile(pathJson, JSON.stringify({fecha:today}), function (err) {
                if (err) {console.log(err);}
            });
        } else {
            fs.writeFile(pathJson,JSON.stringify({fecha:today}), function (err) {
                if (err) { console.log(err); }});
        }
    } catch (error) {
        console.log(error)
    }
}

const emitEventSocket = async (event, data) => {
   if(socket!= undefined){
     socket.emit(event,data);
   }
}

/**
 * Lee la ultima fila del excel, con la intension de sacar la fecha y hora (EN PRINCIPIO)
 * @param {*} number 
 * @param {*} message 
 */
 const readLastFileJsonAndResponse = async (number, body , deviceType, type) => {
    const pathJson = `./chats/${number}.json`;
    const today = moment();
    if (fs.existsSync(pathJson)) {
        try {
            fs.readFile(pathJson, (err, data) => {
                if (err) console.log(err);
                let ultimaFecha = JSON.parse(data);
                let fecha = moment(ultimaFecha.fecha);
                const diffMinutes = today.diff(fecha, 'minutes');
                if (diffMinutes > 720) {
                    sendMessage(number, messages.BIENVENIDA.join(''));
                    sendMessage(number, messages.MENU.join(''));
                } else {
                    replyAsk(number, body, true, deviceType, type);
                }
            });
        } catch (error) {
            console.log("Json Error",error)
            replyAsk(number, body, true, deviceType, type);
        }
    }
}

/**
 * Saludos a primera respuesta
 * @param {*} req 
 * @param {*} res 
 */
const greetCustomer = (from) => new Promise((resolve, reject) => {
    from = from.replace('@c.us', '');

    const pathExcel = `./chats/${from}@c.us.json`;
    if (!fs.existsSync(pathExcel)) {

        sendMessage(from,  messages.BIENVENIDA.join(''));
        sendMessage(from, messages.MENU.join(''));

    }
    resolve(true)
})


/**
 * Controladores
 */

const sendMessagePost = (req, res) => {
    const { message, number } = req.body
    console.log(message, number);
    sendMessage(number, message)
    res.send({ status: 'Enviado!' })
}


const countChats = async () => {
    const pathChats = `./chats`;
    const today = 
    fs.readdir(pathChats, (err, files) => {
        console.log(files.length);
    });
}

/**
 * servicios
 */

 const getReports = async (req, res) => {

    

    //  try{
         
    //     let datos = [];
    //     const paths=["./metrics/2021/11/12/20211112-daylySummarized.json",
    //     "./metrics/2021/11/13/20211113-daylySummarized.json",
    //     "./metrics/2021/11/14/20211114-daylySummarized.json",
    //     "./metrics/2021/11/15/20211115-daylySummarized.json"];

    //     paths.forEach(curretnPath => {
    //         console.log(curretnPath)
    //         const data = await fs.readFile(`${curretnPath}`)
    //         datos.push(JSON.stringify(data))
    //     });
        
    // }catch(err){
    //     console.log(err);
    // }finally{
    //     res.send(JSON.stringify(datos));
    // }

    
    
   
  
}



//Evento que se ejecuta al iniciar la conexion web

/**
 * Rutas
 */
app.get('/', (req, res) => {
    res.redirect("/inicio")
})

app.get('/inicio', (req, res) => {
    res.sendFile(__dirname + '/views/index.html')
})

app.get('/reconectar', async (req, res) => {
    emitEventSocket('showLoading');
    withSession();
})

app.get('/desconectar', (req, res) => {
    emitEventSocket('showLoading');
    client.destroy().then(resp=>{

    }).finally( ()=>{
        if (fs.existsSync(SESSION_FILE_PATH)) {
            fs.unlinkSync(SESSION_FILE_PATH);
            client= null;
            withOutSession()
        } else {
            client= null;
            withOutSession()
        }
    })
    res.redirect("/inicio");
    


})


app.get('/getReports',async (req,res)=>{

        

        res.send(await resolveAfter2Seconds())
        

});
        
async function resolveAfter2Seconds() {
    let datos = [];
    try{
         
        const paths=[
            "./metrics/2021/11/12/20211112-daylySummarized.json",
            "./metrics/2021/11/13/20211113-daylySummarized.json",
            "./metrics/2021/11/14/20211114-daylySummarized.json",
            "./metrics/2021/11/15/20211115-daylySummarized.json",
            "./metrics/2021/11/16/20211116-daylySummarized.json",
            "./metrics/2021/11/17/20211117-daylySummarized.json",
            "./metrics/2021/11/18/20211118-daylySummarized.json",
            "./metrics/2021/11/179/20211119-daylySummarized.json"];

        paths.forEach(curretnPath => {
            console.log(curretnPath)
            const data = fs.readFileSync(`${curretnPath}`)
            datos.push(JSON.parse(data))
        });
        
    }catch(err){
        console.log(err);
    }finally{
       return datos;
    }
}



app.post('/send', sendMessagePost);
/**
 * Revisamos si existe archivo con credenciales!
 */
(fs.existsSync(SESSION_FILE_PATH)) ? withSession() : withOutSession();



server.listen(port, () => {
    console.log('Server ready!',"http://localhost:"+port+"/inicio");
})
