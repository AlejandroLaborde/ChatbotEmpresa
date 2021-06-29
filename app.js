/**
 * ⚡⚡⚡ DECLARAMOS LAS LIBRERIAS y CONSTANTES A USAR! ⚡⚡⚡
 */
const fs = require('fs');
const mimeDb = require('mime-db')
const express = require('express');
const moment = require('moment');
const ora = require('ora');
const chalk = require('chalk');
const ExcelJS = require('exceljs');
const qrcode = require('qrcode-terminal');
const qr = require('qrcode');
const { Client, MessageMedia } = require('whatsapp-web.js');
const flow = require('./flow/steps.json')
const messages = require('./flow/messages.json')
const app = express();
app.use(express.urlencoded({ extended: true }))
const SESSION_FILE_PATH = './session.json';
let port = process.env.PORT || 3000
let client;
let sessionData;
let qrclient="Not found";
let clientReady = false;
let otraSession = false;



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
const saveMedia = (media) => {

    const extensionProcess = mimeDb[media.mimetype]
    const ext = extensionProcess.extensions[0]
    fs.writeFile(`./media/${media.filename}.${ext}`, media.data, { encoding: 'base64' }, function (err) {
        console.log('** Archivo Media Guardado.. **');
    });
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
    readChat(number, message)
    console.log(`${chalk.red('⚡⚡⚡ Enviando mensajes....')}`);
}

/**
 * Escuchamos cuando entre un mensaje
 */
const listenMessage = () => {
    client.on('message', async msg => {
        const { from, to, body } = msg; 
        //34691015468@c.us
        console.log("ENTRO ACA")
        console.log(msg.hasMedia); // Valida si el archivo es un archivo
        if (msg.hasMedia) {
            const media = await msg.downloadMedia();
            saveMedia(media);
            // do something with the media data here
        }else{
            console.log("from", from)
            await greetCustomer(from);
            await replyAsk(from, body);
        }


        // await readChat(from, body)
        // console.log(`${chalk.red('⚡⚡⚡ Enviando mensajes....')}`);
        // console.log('Guardar este número en tu Base de Datos:', from);

    });
}

/**
 * Escuchamos cuando entre un mensaje
 */
 const listenChanges = () => {

    client.on('disconnected',()=>{
        otraSession=true;
    })
}

/**
 * Response a pregunta
 */

 
//🟥🟧🟨🟩🟦🟪🟫⬛🟥🟧🟨🟩🟦🟪🟫⬛
const replyAsk = (from, answer) => new Promise((resolve, reject) => {
    
    if (flow.STEP_1.includes(answer.toLowerCase() )) {
        const message = messages.INFORMACION.join('')
        console.log(`---------->`, answer, ' -> ', message );
        sendMessage(from, message ) 
        sendMessage(from, messages.VOLVER_MENU.join('') );
        return
    }
    if (flow.STEP_2.includes(answer.toLowerCase() )) {
        const message = messages.INFO_PRODUCTOS.join('');
        console.log(`---------->`, answer, ' -> ', message );
        sendMessage(from, message ) 
        sendMessage(from, messages.VOLVER_MENU.join('') );
        return
    }

    if (flow.STEP_3.includes(answer.toLowerCase() )) {
        const message = messages.ENVIOS.join('')
        console.log(`---------->`, answer, ' -> ', message );
        sendMessage(from, message ) 
        sendMessage(from, messages.VOLVER_MENU.join('') );
        return
    }

    if (flow.STEP_4.includes(answer.toLowerCase() )) {
        const message = messages.METODO_PAGO.join('')
        console.log(`---------->`, answer, ' -> ', message );
        sendMessage(from, message ) 
        sendMessage(from, messages.VOLVER_MENU.join('') );
        return
    }

    if (flow.STEP_5.includes(answer.toLowerCase() )) {
        const message = messages.CATALOGO.join('')
        console.log(`---------->`, answer, ' -> ', message );
        sendMessage(from, message ) 
        sendMessage(from, messages.VOLVER_MENU.join('') );
        return
    }

    if (flow.STEP_6.includes(answer.toLowerCase() )) {
        const message = messages.PEDIDO.join('')
        console.log(`---------->`, answer, ' -> ', message );
        sendMessage(from, message ) 
        
        return
    }

    if (flow.STEP_7.includes(answer.toLowerCase() )) {
        const message = messages.WEB.join('')
        console.log(`---------->`, answer, ' -> ', message );
        sendMessage(from, message ) 
        sendMessage(from, messages.VOLVER_MENU.join('') );
        return
    }
    if (flow.STEP_8.includes(answer.toLowerCase() )) {
        const message = messages.PERSONALIZAR.join('')
        console.log(`---------->`, answer, ' -> ', message );
        sendMessage(from, message ) 
        sendMessage(from, messages.VOLVER_MENU.join('') );
        return
    }
    if (flow.STEP_0.includes(answer.toLowerCase() )) {
        const message = messages.MENU.join('')
        console.log(`---------->`, answer, ' -> ', message );
        sendMessage(from, message ) 
        return
    }
    if (flow.STEP_0.includes(answer.toLowerCase() )) {
        const message = messages.MENU.join('')
        console.log(`---------->`, answer, ' -> ', message );
        sendMessage(from, message ) 
        return
    }

})



/**
 * Revisamos si tenemos credenciales guardadas para inciar sessio
 * este paso evita volver a escanear el QRCODE
 */
const withSession = () => {
    // Si exsite cargamos el archivo con las credenciales
    const spinner = ora(`Cargando ${chalk.yellow('Validando session con Whatsapp...')}`);
    sessionData = require(SESSION_FILE_PATH);
    spinner.start();
    client = new Client({ puppeteer: { headless: true, args: ['--no-sandbox'] }, session: sessionData });
    client.on('ready', () => {
        console.log('Client is ready!');
        spinner.stop();
        otraSession=false;
        clientReady=true;
        connectionReady();
    });



    client.on('auth_failure', () => {
        spinner.stop();
        if(fs.existsSync(SESSION_FILE_PATH)){
            fs.unlinkSync(SESSION_FILE_PATH)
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
    otraSession=false;
    client = new Client({ puppeteer: { headless: true, args: ['--no-sandbox'] }});
    client.on('qr', qr => {
        qrcode.generate(qr, { small: true });
        qrclient = qr;
    });

    client.on('ready', () => {
        console.log('Client is ready!');
        otraSession=false;
        clientReady=true;
        connectionReady();
    });

    client.on('auth_failure', () => {
        clientReady=false;
        if(fs.existsSync(SESSION_FILE_PATH)){
            fs.unlinkSync(SESSION_FILE_PATH)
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

/**
 * Difundir mensaje a clientes
 */
const readExcel = async () => {
    const pathExcel = `./chats/clientes-saludar.xlsx`;
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(pathExcel);
    const worksheet = workbook.getWorksheet(1);
    const columnNumbers = worksheet.getColumn('A');
    columnNumbers.eachCell((cell, rowNumber) => {
        const numberCustomer = cell.value

        const columnDate = worksheet.getRow(rowNumber);
        let prevDate = columnDate.getCell(2).value;
        prevDate = moment.unix(prevDate);
        const diffMinutes = moment().diff(prevDate, 'minutes');

        // Si ha pasado mas de 60 minuitos podemos enviar nuevamente
        if (diffMinutes > 60) {
            sendMessage(numberCustomer)
            columnDate.getCell(2).value = moment().format('X')
            columnDate.commit();

        }
    });
 
    workbook.xlsx.writeFile(pathExcel);

}


/**
 * Guardar historial de conversacion
 * @param {*} number 
 * @param {*} message 
 */
const readChat = async (number, message) => {
    const pathExcel = `./chats/${number}.xlsx`;
    const workbook = new ExcelJS.Workbook();
    const today = moment().format('DD-MM-YYYY hh:mm')

    if (fs.existsSync(pathExcel)) {
        /**
         * Si existe el archivo de conversacion lo actualizamos
         */
        const workbook = new ExcelJS.Workbook();
        workbook.xlsx.readFile(pathExcel)
            .then(() => {
                const worksheet = workbook.getWorksheet(1);
                const lastRow = worksheet.lastRow;
                var getRowInsert = worksheet.getRow(++(lastRow.number));
                getRowInsert.getCell('A').value = today;
                getRowInsert.getCell('B').value = message;
                getRowInsert.commit();
                workbook.xlsx.writeFile(pathExcel);
            });

    } else {
        /**
         * NO existe el archivo de conversacion lo creamos
         */
        const worksheet = workbook.addWorksheet('Chats');
        worksheet.columns = [
            { header: 'Fecha', key: 'number_customer' },
            { header: 'Mensajes', key: 'message' }
        ];
        worksheet.addRow([today, message]);
        workbook.xlsx.writeFile(pathExcel)
            .then(() => {

                console.log("saved");
            })
            .catch((err) => {
                console.log("err", err);
            });
    }
}

/**
 * Saludos a primera respuesta
 * @param {*} req 
 * @param {*} res 
 */

const greetCustomer = (from) => new Promise((resolve, reject) => {
    from = from.replace('@c.us', '');

    const pathExcel = `./chats/${from}@c.us.xlsx`;
    if (!fs.existsSync(pathExcel)) {
    
        const firstMessage =  messages.BIENVENIDA.join(' ');
        sendMedia(from, 'hola-compostame.png');
        sendMessage(from, firstMessage);
        sendMessage(from, messages.MENU.join(' '));
        // sendMedia(from, 'curso-2.png')
        // sendMedia(from, 'curso-3.png')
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
app.get('/',(req,res)=>{
    res.redirect("/inicio")
})
app.get('/inicio',(req,res)=>{
    qr.toDataURL(qrclient, (err, src) => {
        if (err) res.send("Error occured");
        res.render(__dirname + '/views/index', { titulo: app.get('appName'), qrclient: qrclient , clientReady:clientReady, src:src })
    });
})

app.get('/running',(req,res)=>{
    qr.toDataURL(qrclient, (err, src) => {
        if (err) res.send("Error occured");
        res.render(__dirname + '/views/running', { titulo: app.get('appName'), qrclient: qrclient , clientReady:clientReady, src:src })
    });
})

app.get('/reconectar',(req,res)=>{
    otraSession = false;
    clientReady = false;
    
    withSession();
}) 

app.get('/desconectar',(req,res)=>{
    if (fs.existsSync(SESSION_FILE_PATH)){
        fs.unlinkSync(SESSION_FILE_PATH);
        withOutSession()
    }else{
        withOutSession()
    }
    console.log("entro aca")
    otraSession = false;
    clientReady = false;
    qr.toDataURL(qrclient, (err, src) => {
        if (err) res.send("Error occured");
        res.render(__dirname + '/views/index', { titulo: app.get('appName'), qrclient: qrclient , clientReady:clientReady, src:src })
    });

}) 


app.get('/codigo', async (req, res) => {
    qr.toDataURL(qrclient, (err, src) => {
        if (err) res.send("Error occured");
        res.send({src:src,clientReady:clientReady,otraSession:otraSession})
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