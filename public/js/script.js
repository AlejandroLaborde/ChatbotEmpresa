let showingQRCode = document.getElementById('showingQRCode');
let botRunning = document.getElementById('botRunning');
let otherSession = document.getElementById('otherSession');
let loading = document.getElementById('loading');


var socket = io();

socket.on('updateClient', function (data) {
  console.log('updateClient',data)
});

socket.on('reconectClient', function (data) {
    console.log('reconectClient',data)
});

socket.on('codeQrClient', function (qrCode) {
    console.log("Actualiza codigo qr")
    updateView(true,false,false,false);
    document.getElementById("waqrcode").src = qrCode;
});

socket.on('readyClient', function (data) {
    updateView(false,true,false,false);
    console.log('readyClient',data)
});

socket.on('otherSessionClient', function (data) {
    updateView(false,false,true,false);
    
});

socket.on('showLoading', function (data) {
    updateView(false,false,false,true);
});

socket.on('initialData', function (data) {
    console.log(data)
    switch (data.lastStatus) {
    case 'readyClient':
        updateView(false,true,false,false);
        break;
    case 'codeQrClient':
        document.getElementById("waqrcode").src = data.qrCode;
        updateView(true,false,false,false);
        break;
    case 'otherSessionClient':
        updateView(false,false,true,false);
        break;

    default:
        updateView(false,false,false,true);
        break;
}
    
});


function reconectar(){
    
    fetch("/reconectar").then(resp=>{
        resp.json().then(codigo=>{
           clientReady=codigo.clientReady;   
           otraSession = codigo.otraSession; 
        }).catch(err=>{
            console.log(err)
        })
    }).catch(err=>{
        console.log(err)
    })
}


function verInformes(){
    
}



/**
 * 
 * @param {*Boolean: change style to none if false} showingQRCode 
 * @param {*Boolean: change style to none if false} botRunning 
 * @param {*Boolean: change style to none if false} otherSession 
 */
function updateView( showingQRCodeBoolean ,botRunningBoolean ,otherSessionBoolean,loadingBoolean ){
    if(showingQRCodeBoolean){
        showingQRCode.style.display = "";
        botRunning.style.display = "NONE";
        otherSession.style.display = "NONE";
        loading.style.display = "NONE";
        
    }
    if(botRunningBoolean){
        showingQRCode.style.display = "NONE";
        botRunning.style.display = "";
        otherSession.style.display = "NONE";
        loading.style.display = "NONE";
    }
    if(otherSessionBoolean){
        showingQRCode.style.display = "NONE";
        botRunning.style.display = "NONE";
        otherSession.style.display = "";
        loading.style.display = "NONE";
    }
    if(loadingBoolean){
        showingQRCode.style.display = "NONE";
        botRunning.style.display = "NONE";
        otherSession.style.display = "NONE";
        loading.style.display = "";
    }
}
