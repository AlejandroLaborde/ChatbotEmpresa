
const ExcelJS = require('exceljs');
const moment = require('moment');
const fs = require('fs');
const { MessageMedia, Buttons } = require('whatsapp-web.js');
const { cleanNumber } = require('./handle')
const DELAY_TIME = 170; //ms
const DIR_MEDIA = `${__dirname}/../mediaSend`;
// import { Low, JSONFile } from 'lowdb'
// import { join } from 'path'
const { saveMessage } = require('../adapter')
/**
 * Enviamos archivos multimedia a nuestro cliente
 * @param {*} number 
 * @param {*} fileName 
 */

const sendMedia = (client, number, fileName) => {
    number = cleanNumber(number)
    const file = `${DIR_MEDIA}/${fileName}`;
    if (fs.existsSync(file)) {
        const media = MessageMedia.fromFilePath(file);
        client.sendMessage(number, media, { sendAudioAsVoice: true });
    }
}

/**
 * Enviamos archivos como notas de voz
 * @param {*} number 
 * @param {*} fileName 
 */

 const sendMediaVoiceNote = (client, number, fileName) => {
    number = cleanNumber(number)
    const file = `${DIR_MEDIA}/${fileName}`;
    if (fs.existsSync(file)) {
        const media = MessageMedia.fromFilePath(file);
        client.sendMessage(number, media ,{ sendAudioAsVoice: true });
    }
}

/**
 * Enviamos un mensaje simple (texto) a nuestro cliente
 * @param {*} number 
 */
const sendMessage = async (client, number = null, text = null, trigger = null) => {
   setTimeout(async () => {
    number = cleanNumber(number)
    const message = text
    client.sendMessage(number, message);
    // mensajes enviados por el bot
    await readChat(number, message, trigger,false)
    console.log(`⚡⚡⚡ Enviando mensajes....`);
   },DELAY_TIME)
}

/**
 * Enviamos un mensaje con buttons a nuestro cliente
 * @param {*} number 
 */
const sendMessageButton = async (client, number = null, text = null, actionButtons) => {
    number = cleanNumber(number)
    const { title = null, message = null, footer = null, buttons = [] } = actionButtons;
    let button = new Buttons(message,[...buttons], title, footer);
    client.sendMessage(number, button);

    console.log(`⚡⚡⚡ Enviando mensajes....`);
}


/**
 * Opte
 */
const lastTrigger = (number) => new Promise((resolve, reject) => {
    number = cleanNumber(number)
    const pathJson = `${__dirname}/../chats/${number}.json`;
    if (fs.existsSync(pathJson)) {
        var lastStep = "";
        try {
            fs.readFile(pathJson, (err, data) => {
                if (err) console.log(err);
                lastStep = JSON.parse(data);
                messages = lastStep.messages.filter(data=>!data.clientMessage && data.trigger!='DEFAULT');
                console.log(messages)
                resolve(lastStep.messages[lastStep.messages.length-1].trigger)
            });
        } catch (error) {
            console.log("Error al leer datos JSON",error)
        }
        
    } else {
        resolve(null)
    }
})

/**
 * Opte
 */
 const dateLastMessage = (number) => new Promise((resolve, reject) => {
    number = cleanNumber(number)
    const pathJson = `${__dirname}/../chats/${number}.json`;
    if (fs.existsSync(pathJson)) {
        var lastMessage = "";
        try {
            fs.readFile(pathJson, (err, data) => {
                if (err) console.log(err);
                lastMessage = JSON.parse(data);
                resolve(lastMessage.messages[lastMessage.messages.length-1].date)
            });
        } catch (error) {
            console.log("Error al leer datos JSON",error)
        }
        
    } else {
        resolve(null)
    }
})

/**
 * Opte
 */
 const countMessages = (number) => new Promise((resolve, reject) => {
    number = cleanNumber(number)
    const pathJson = `${__dirname}/../chats/${number}.json`;
    if (fs.existsSync(pathJson)) {
        var lastMessage = "";
        try {
            fs.readFile(pathJson, (err, data) => {
                if (err) console.log(err);
                lastMessage = JSON.parse(data);
                resolve(lastMessage.messages.length-1)
            });
        } catch (error) {
            console.log("Error al leer datos JSON",error)
        }
        
    } else {
        resolve(null)
    }
})

/**
 * Guardar historial de conversacion
 * @param {*} number 
 * @param {*} message 
 */
const readChat = async (number, message, trigger, clientMessage) => {
    number = cleanNumber(number)
    await saveMessage( message, trigger, number, clientMessage )
    console.log('Saved')
}

module.exports = { sendMessage, sendMedia, lastTrigger, sendMessageButton, readChat, sendMediaVoiceNote , dateLastMessage ,countMessages }