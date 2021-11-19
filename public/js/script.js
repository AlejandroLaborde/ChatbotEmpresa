let showingQRCode = document.getElementById('showingQRCode');
let botRunning = document.getElementById('botRunning');
let otherSession = document.getElementById('otherSession');
let loading = document.getElementById('loading');
let chatbotView = document.getElementById('chatbotView');
let colossusView = document.getElementById('colossusView');
let informe1 = document.getElementById('informe1');
let informe2 = document.getElementById('informe2');
let informe3 = document.getElementById('informe3');
const ctx = document.getElementById('myChart').getContext('2d');




var socket = io();

socket.on('updateClient', function (data) {
  
});

socket.on('reconectClient', function (data) {
    
});

socket.on('codeQrClient', function (qrCode) {
    updateViewChatbot(true,false,false,false);
    document.getElementById("waqrcode").src = qrCode;
});

socket.on('readyClient', function (data) {
    updateViewChatbot(false,true,false,false);
});

socket.on('otherSessionClient', function (data) {
    updateViewChatbot(false,false,true,false);
    
});

socket.on('showLoading', function (data) {
    updateViewChatbot(false,false,false,true);
});

socket.on('initialData', function (data) {
    switch (data.lastStatus) {
    case 'readyClient':
        updateViewChatbot(false,true,false,false);
        break;
    case 'codeQrClient':
        document.getElementById("waqrcode").src = data.qrCode;
        updateViewChatbot(true,false,false,false);
        break;
    case 'otherSessionClient':
        updateViewChatbot(false,false,true,false);
        break;
    default:
        updateViewChatbot(false,false,false,true);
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


/**
 * 
 * @param {*Boolean: change style to none if false} showingQRCode 
 * @param {*Boolean: change style to none if false} botRunning 
 * @param {*Boolean: change style to none if false} otherSession 
 */
function updateViewChatbot( showingQRCodeBoolean ,botRunningBoolean ,otherSessionBoolean,loadingBoolean ){

    showingQRCode.style.display = "NONE";
    botRunning.style.display = "NONE";
    otherSession.style.display = "NONE";
    loading.style.display = "NONE";
    
    if(showingQRCodeBoolean) showingQRCode.style.display = "";
    if(botRunningBoolean)    botRunning.style.display = "";
    if(otherSessionBoolean)  otherSession.style.display = "";
    if(loadingBoolean)       loading.style.display = "";
}

/**
 * 
 * @param {*Boolean: change style to none if false} showingQRCode 
 * @param {*Boolean: change style to none if false} botRunning 
 * @param {*Boolean: change style to none if false} otherSession 
 */
 function updateViewSections( view ){

    chatbotView.style.display = "NONE";
    colossusView.style.display = "NONE";
    informe1.style.display = "NONE";
    informe2.style.display = "NONE";
    informe3.style.display = "NONE";
    
    
    if(view=='chatbotView')    chatbotView.style.display = "";
    if(view=='informe1')       informe1.style.display = "";
    if(view=='informe2')       informe2.style.display = "";
    if(view=='informe3')       informe3.style.display = "";
    if(view=='colossusView')   colossusView.style.display = "";
   
}


async function clickInformes(report){

    updateViewSections(report)

    const response = await fetch("/getReports");
    let data = await response.json()
    
    //aca deberian ir las fechas
    let labels= await data.map(function(obj){
        return obj.date;
     });
    var datos = await data.map(function(obj){
        return obj.countClients;
     });
    console.log(datos);
     const myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Cantidad Clientes',
                data: await data.map(function(obj){
                    return obj.countClients;
                 }),
                backgroundColor: [
                    'rgba(255, 99, 132, 0.2)',
                    'rgba(54, 162, 235, 0.2)',
                    'rgba(255, 206, 86, 0.2)',
                    'rgba(75, 192, 192, 0.2)',
                    'rgba(153, 102, 255, 0.2)',
                    'rgba(255, 159, 64, 0.2)'
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)',
                    'rgba(255, 159, 64, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}






