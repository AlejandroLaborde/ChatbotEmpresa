
let showingQRCode = document.getElementById('showingQRCode');
let botRunning = document.getElementById('botRunning');
let otherSession = document.getElementById('otherSession');
let loading = document.getElementById('loading');
let chatbotView = document.getElementById('chatbotView');
let colossusView = document.getElementById('colossusView');
let resumeTodayView = document.getElementById('resumeTodayView');
let informe2 = document.getElementById('informe2');
let personalizacionView = document.getElementById('personalizacionView');
const ctx = document.getElementById('clientsID').getContext('2d');
const deviceChartCtx = document.getElementById('deviceChart').getContext('2d');
const optionChartCtx = document.getElementById('optionChart').getContext('2d');
const optionChartIDCtx = document.getElementById('optionChartID').getContext('2d');





var socket = io();
let clientsID;
let deviceChart;
let optionChart;
let optionChartID;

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
    console.log(view);
    chatbotView.style.display = "NONE";
    colossusView.style.display = "NONE";
    resumeTodayView.style.display = "NONE";
    informe2.style.display = "NONE";
    personalizacionView.style.display = "NONE";
    
    
    if( view =='chatbotView')     chatbotView.style.display = "";
    if( view =='resumeTodayView') resumeTodayView.style.display = "";
    if( view =='informe2')        informe2.style.display = "";
    if( view =='colossusView')    colossusView.style.display = "";
    if( view =='personalizacionView')    personalizacionView.style.display = "";
    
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
    
    let listNonResponseMessages = document.getElementById('listNonResponseMessages');
    for (let index = 0; index < data.nonResponseMessages.length; index++) {
        const li = document.createElement("li");
        li.classList.add("list-group-item");
        li.textContent= data.nonResponseMessages[index];
        listNonResponseMessages.appendChild(li);
    }
    console.log(data.nonResponseMessages)
    // data.nonResponseMessages.forEach(element => {
    //     const li = document.createElement("li");
    //     li.textContent= element;
    //     listNonResponseMessages.appendChild(li);
    // });

    if (deviceChart) { deviceChart.destroy(); }
    deviceChart = await returnChart(deviceChartCtx,
                                'doughnut',
                                'Dispositivos',
                                ['androidDevice','webDevice','iosDevice'],
                                [data.androidDevice,data.webDevice,data.iosDevice]);

    if (optionChart) { optionChart.destroy(); }
    optionChart = await returnChart(optionChartCtx,
                                    'bar',
                                    'Opciones Seleccionadas',
                                    [data.steps.STEP_0,data.steps.STEP_1,data.steps.STEP_2,data.steps.STEP_3,data.steps.STEP_4,data.steps.STEP_5,data.steps.STEP_6,data.steps.STEP_7,data.steps.STEP_8,data.steps.STEP_9,data.steps.STEP_10,data.steps.STEP_D],
                                    [data.option0,data.option1,data.option2,data.option3,data.option4,data.option5,data.option6,data.option7,data.option8,data.option9,data.option10,data.optionD]);
        
}

async function getReports(report,days){

    updateViewSections(report)

    const response = await fetch("/getDailyReports?days="+days);
    console.log(response)
    let data = await response.json()
    //aca deberian ir las fechas
    let labels= await data.map(function(obj){
        console.log(obj)
        return obj.date;
     });
    let datos =  await data.map(function(obj){
        return obj.countClients;
    });
    if (clientsID) {
        clientsID.destroy();
    }
    clientsID = await returnChart(ctx,'line','CantidadClientes',labels,datos);

    let aux = await data.reduce((a,b)=>{
        //TODO mejorar esto... 
        a.countMessages= a.countMessages+ b.countMessages;
        a.countClients= a.countClients+ b.countClients;
        a.countWapideloOrder= a.countWapideloOrder+ b.countWapideloOrder;
        a.nonResponse= a.nonResponse+ b.nonResponse;
        a.option0= a.option0+ b.option0;
        a.option1= a.option1+ b.option1;
        a.option2= a.option2+ b.option2;
        a.option3= a.option3+ b.option3;
        a.option4= a.option4+ b.option4;
        a.option5= a.option5+ b.option5;
        a.option6= a.option6+ b.option6;
        a.option7= a.option7+ b.option7;
        a.option8= a.option8+ b.option8;
        a.option9= a.option9+ b.option9;
        a.option10= a.option10+ b.option10;
        a.optionD= a.optionD+ b.optionD;

        return a
    })

    const response2 = await fetch("/getSteps");
    let steps = await response2.json()

    if (deviceChart) { deviceChart.destroy(); }
    deviceChart = await returnChart(optionChartIDCtx,
                                'bar',
                                'Opciones Seleccionadas',
                                [steps.STEP_0,steps.STEP_1,steps.STEP_2,steps.STEP_3,steps.STEP_4,steps.STEP_5,steps.STEP_6,steps.STEP_7,steps.STEP_8,steps.STEP_9,steps.STEP_10,steps.STEP_D],
                                [aux.option0,aux.option1,aux.option2,aux.option3,aux.option4,aux.option5,aux.option6,aux.option7,aux.option8,aux.option9,aux.option10,aux.optionD]);

    let countClients = document.getElementById('countClientsID');
    let countMessages = document.getElementById('countMessagesID');
    let countNoMessages = document.getElementById('countNoMessagesID');
    let countWapideloOrder = document.getElementById('countWapideloOrderID');
    if(countClients.firstChild){ countClients.removeChild( countClients.firstChild );}
    countClients.appendChild( document.createTextNode(aux.countClients) );
    if(countMessages.firstChild){ countMessages.removeChild( countMessages.firstChild );}
    countMessages.appendChild( document.createTextNode(aux.countMessages) );
    if(countNoMessages.firstChild){ countNoMessages.removeChild( countNoMessages.firstChild );}
    countNoMessages.appendChild( document.createTextNode(aux.nonResponse) );
    if(countWapideloOrder.firstChild){ countWapideloOrder.removeChild( countWapideloOrder.firstChild );}
    countWapideloOrder.appendChild( document.createTextNode(aux.countWapideloOrder) );
}

async function returnChart(componentHtml,type,nameLabel,labels, data) {
    
    return new Chart(componentHtml, {
        type: type,
        data: {
            labels: labels,
            datasets: [{
                label: nameLabel,
                data: data,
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






