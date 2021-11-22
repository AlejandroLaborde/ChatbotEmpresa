
let showingQRCode = document.getElementById('showingQRCode');
let botRunning = document.getElementById('botRunning');
let otherSession = document.getElementById('otherSession');
let loading = document.getElementById('loading');
let chatbotView = document.getElementById('chatbotView');
let colossusView = document.getElementById('colossusView');
let resumeTodayView = document.getElementById('resumeTodayView');
let informe2 = document.getElementById('informe2');
let informe3 = document.getElementById('informe3');
const ctx = document.getElementById('myChart').getContext('2d');
const deviceChartCtx = document.getElementById('deviceChart').getContext('2d');
const optionChartCtx = document.getElementById('optionChart').getContext('2d');




var socket = io();
let myChart;
let deviceChart;
let optionChart;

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
    resumeTodayView.style.display = "NONE";
    informe2.style.display = "NONE";
    informe3.style.display = "NONE";
    
    
    if(view=='chatbotView')     chatbotView.style.display = "";
    if(view=='resumeTodayView') resumeTodayView.style.display = "";
    if(view=='informe2')        informe2.style.display = "";
    if(view=='informe3')        informe3.style.display = "";
    if(view=='colossusView')    colossusView.style.display = "";
   
}

async function getReportsToday() {
    updateViewSections('resumeTodayView');
    const response = await fetch("/getResumeToday");
    let data = await response.json()
    console.log(data)
    let countClients = document.getElementById('countClients');
    let countMessages = document.getElementById('countMessages');
    let countNoMessages = document.getElementById('countNoMessages');
    let countWapideloOrder = document.getElementById('countWapideloOrder');
    if(countClients.firstChild){ countClients.removeChild( countClients.firstChild );}
    countClients.appendChild( document.createTextNode(data.countClients) );
    if(countMessages.firstChild){ countMessages.removeChild( countMessages.firstChild );}
    countMessages.appendChild( document.createTextNode(data.countMessages) );
    if(countNoMessages.firstChild){ countNoMessages.removeChild( countNoMessages.firstChild );}
    countNoMessages.appendChild( document.createTextNode(data.nonResponse) );
    if(countWapideloOrder.firstChild){ countWapideloOrder.removeChild( countWapideloOrder.firstChild );}
    countWapideloOrder.appendChild( document.createTextNode(data.countWapideloOrder) );
    console.log(data.timesMessage)

    if (deviceChart) {
        deviceChart.destroy();
    }
    deviceChart = new Chart(deviceChartCtx, {
        type: 'doughnut',
        data: {
            labels:  ['androidDevice','webDevice','iosDevice'],
            datasets: [{
                label: 'Dispositivos',
                data: [data.androidDevice,data.webDevice,data.iosDevice],
                backgroundColor: [
                    'rgba(255, 99, 132)',
                    'rgba(54, 162, 235)',
                    'rgba(255, 206, 86)',
                    'rgba(75, 192, 192)',
                    'rgba(153, 102, 255)',
                    'rgba(255, 159, 64)'
                ],
                borderColor: [
                    'rgb(75, 192, 192)',
                ],
                tension: 0.1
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

    if (optionChart) {
        optionChart.destroy();
    }
    optionChart = new Chart(optionChartCtx, {
        type: 'bar',
        data: {
            labels:  [data.steps.STEP_0,data.steps.STEP_1,data.steps.STEP_2,data.steps.STEP_3,data.steps.STEP_4,data.steps.STEP_5,data.steps.STEP_6,data.steps.STEP_7,data.steps.STEP_8,data.steps.STEP_9,data.steps.STEP_10,data.steps.STEP_D],
            datasets: [{
                label: 'Opciones Seleccionadas',
                data: [data.option0,data.option1,data.option2,data.option3,data.option4,data.option5,data.option6,data.option7,data.option8,data.option9,data.option10,data.optionD],
                backgroundColor: [
                    'rgba(255, 99, 132)',
                    'rgba(54, 162, 235)',
                    'rgba(255, 206, 86)',
                    'rgba(75, 192, 192)',
                    'rgba(153, 102, 255)',
                    'rgba(255, 159, 64)'
                ],
                borderColor: [
                    'rgb(75, 192, 192)',
                ],
                tension: 0.1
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

async function clickInformes(report,days){

    updateViewSections(report)

    const response = await fetch("/getDailyReports?days="+days);
    let data = await response.json()
    
    //aca deberian ir las fechas
    let labels= await data.map(function(obj){
        return obj.date;
     });


    if (myChart) {
        myChart.destroy();
    }
     myChart = new Chart(ctx, {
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
                    'rgb(75, 192, 192)',
                ],
                tension: 0.1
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






