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
let port = process.env.PORT || 3000
let client;
let sessionData;
let qrclient = "Not found";
let clientReady = false;
let otraSession = false;
let nroCarlaCompostame = "5491158100725@c.us";




/**
 * Seattings
 */
app.set('appName', 'Chatbot Compostame');
app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');
app.use(express.static(__dirname + "/public"));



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
    
    /*fs.writeFile(`./media/${media.filename}.${ext}`, media.data, { encoding: 'base64' }, function (err) {
        console.log('** Archivo Media Guardado.. **');
    });*/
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
        const { from, to, body } = msg;
        if (msg.hasMedia) {
            //Esto esta preparado para guardar las imagenes que lleguen
            if (from.toString().length < 27 && !from.includes("status") ) {
                const media = await msg.downloadMedia();
                sendNotificationMedia(media,from);
            }
           
        } else {

            if (from.toString().length < 27 && !from.includes("status")) { // para validar que sea una persona y que no sea un grupo
                pathExcel = `./chats/${from}.json`;
                clientExist = fs.existsSync(pathExcel);
                if (clientExist) {
                   await readLastFileJsonAndResponse(from, body);
                } else {
                    await greetCustomer(from);
                    await replyAsk(from, body, clientExist);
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
        otraSession = true;
    })
}


/**
 * Response a pregunta
 */

 
//🟥🟧🟨🟩🟦🟪🟫⬛🟥🟧🟨🟩🟦🟪🟫⬛
const replyAsk = (from, answer, clientExist) => new Promise((resolve, reject) => {


    if(clientExist){
   
        if(flow.STEP_1.includes(answer.toLowerCase() )) {
            log(from,answer,messages.PEDIDO.join(''));
            sendMessage(from, messages.PEDIDO.join(''));
        }
        else if(flow.STEP_2.includes(answer.toLowerCase() )) {
            log(from,answer,messages.CATALOGO.join(''));
            sendMedia(from, "catalogo.pdf" );
            sendMessage(from, messages.CATALOGO.join(''));
            sendVolverMenu(from);
            
        }
        else if(flow.STEP_3.includes(answer.toLowerCase() )) {
            log(from,answer,messages.INFORMACION.join(''));
            sendMessage(from, messages.INFORMACION.join(''));
            sendVolverMenu(from);
        }
        else if(flow.STEP_4.includes(answer.toLowerCase() )) {
            log(from,answer,messages.ENVIOS.join(''));
            sendMessage(from, messages.ENVIOS.join(''));
           
            setTimeout(() => {
                sendMedia(from, "envios.jpg" );
                sendMessage(from, messages.ENVIOS_MSJ.join(''));
                sendVolverMenu(from);
            }, 1500);
          
           
        }
        else if(flow.STEP_5.includes(answer.toLowerCase() )) {
            log(from,answer,messages.METODO_PAGO.join(''));
            sendMessage(from, messages.METODO_PAGO.join(''));
            sendVolverMenu(from);
            
        }
        else if(flow.STEP_6.includes(answer.toLowerCase() )) {
            log(from,answer,messages.PERSONALIZAR.join(''));
            sendMessage(from, messages.PERSONALIZAR.join(''));
            sendVolverMenu(from);
        }
        else if(flow.STEP_7.includes(answer.toLowerCase() )) {
            log(from,answer,messages.MAYORISTA.join(''));
            sendMessage(from, messages.MAYORISTA.join(''));
            sendVolverMenu(from);
        }
        else if(flow.STEP_8.includes(answer.toLowerCase() )) {
            log(from,answer,messages.PROBLEMAS.join(''));
            sendMessage(from, messages.PROBLEMAS.join(''));
        }
        else if(flow.STEP_0.includes(answer.toLowerCase() )) {
            log(from,answer,messages.MENU.join(''));
            sendMessage(from, messages.MENU.join(''));
        }else if( answer.includes( flow.STEP_Wapidelo1[0] ) && answer.includes( flow.STEP_Wapidelo1[1] ) ){
            log(from,answer,messages.PEDIDO_INFO.join(''));
            log(from,answer,messages.PEDIDO_INFO2.join(''));
            sendMessage(from, messages.PEDIDO_INFO.join('') );
            sendMessage(from, messages.PEDIDO_INFO2.join('') );
          

        }else if( flow.STEP_D.includes(answer.toLowerCase() ) ){
            log(from,answer,messages.CONTACTAR.join(''));
            sendMessage(from,  messages.CONTACTAR.join(''));
            sendMessage(nroCarlaCompostame,"Estan intentandon contactar con representante COMPOSTAME\n Haz click en el link para ir al chat: \n"+ "wa.me/+" + from.replace('@c.us', ''));
            

        }else if( flow.STEP_F.includes(answer.toLowerCase() ) ){
            log(from,answer,messages.PEDIDO_GRACIAS.join(''));
            sendMessage(from, messages.PEDIDO_GRACIAS.join('') );
            sendMessage(from, messages.BOT_EXP.join('') );
           
            
        }else if( flow.STEP_A.includes(answer.toLowerCase()) || flow.STEP_B.includes(answer.toLowerCase())|| flow.STEP_C.includes(answer.toLowerCase()) ){
            log(from,answer,messages.OPINION.join(''));
            sendMessage(from, messages.OPINION.join(''));
            sendMessage(from, messages.MENU.join(''));
            sendVolverMenu(from);
           
        }
        else{
            message = ""
            //message = messages.ERROR.join('');
        }
    }
    
    return

})

function sendVolverMenu( from ){
   setTimeout(() => {
        log(from,"0",messages.VOLVER_MENU.join(''));
        sendMessage(from, messages.VOLVER_MENU.join(''));
    }, 2500); 
}

function log( from, answer , response ){
    console.log("# ", from, " # ", answer , " # ", response);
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
        
        otraSession = false;
        clientReady = true;
        connectionReady();
    });

    client.on('auth_failure', () => {
        if (fs.existsSync(SESSION_FILE_PATH)) {
            fs.unlinkSync(SESSION_FILE_PATH)
            client = null;
            withOutSession()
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

    client.on('qr', qr => {
        qrcode.generate(qr, { small: true });
        qrclient = qr;
    });

    client.on('ready', () => {
        console.log('Client is ready!');
        otraSession = false;
        clientReady = true;
        connectionReady();
    });



    client.on('auth_failure', () => {
        clientReady = false;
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
    listenMessage();
    //readExcel();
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

/**
 * Lee la ultima fila del excel, con la intension de sacar la fecha y hora (EN PRINCIPIO)
 * @param {*} number 
 * @param {*} message 
 */
 const readLastFileJsonAndResponse = async (number, body) => {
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
                    replyAsk(number, body, true);
                }
            });
        } catch (error) {
            console.log("Json Error",error)
            replyAsk(number, body, true);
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

/**
 * Rutas
 */
app.get('/', (req, res) => {
    res.redirect("/inicio")
})

app.get('/inicio', (req, res) => {
    qr.toDataURL(qrclient, (err, src) => {
        if (err) res.send("Error occured");
        res.render(__dirname + '/views/index', { titulo: app.get('appName'), 
                                                qrclient: qrclient, 
                                                clientReady: clientReady, 
                                                src: src, 
                                                otraSession : otraSession })
    });
})


app.get('/actualizar', async (req, res) => {
    res.send({ clientReady: clientReady, otraSession: otraSession }).end()
})

app.get('/reconectar', async (req, res) => {
    otraSession = false;
    clientReady = false;
    withSession();
    res.send({ clientReady: clientReady, otraSession: otraSession }).end()
})

app.get('/desconectar', (req, res) => {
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
    
    otraSession = false;
    clientReady = false;
    qr.toDataURL(qrclient, (err, src) => {
        if (err) res.send("Error occured");
        
        res.redirect("/inicio");
    });

})


app.get('/codigo', async (req, res) => {
    qr.toDataURL(qrclient, (err, src) => {
        if (err) res.send("Error occured");
        res.send({ src: src, clientReady: clientReady, otraSession: otraSession })
    });
});

app.post('/send', sendMessagePost);

/**
 * Revisamos si existe archivo con credenciales!
 */
(fs.existsSync(SESSION_FILE_PATH)) ? withSession() : withOutSession();


app.listen(port, () => {
    console.log('Server ready!');
})