const fs = require('fs');
const path = require('path');
const flow = require('./flow/steps.json')




module.exports = {
    getDailyReports: getDailyReports,
    getResumeToday:getResumeToday
}



function getDailyPathsFiles ( number ) {
    return getLastDays(number).map( date =>{
        return `./metrics/${date[2]}/${date[1]}/${date[0]}/${date[2]}${date[1]}${date[0]}-dailySummarized.json`
    }).reverse()
}




function getLastDays ( number ) {
    return [...Array(parseInt(number))].map((_, i) => {
        return i+1;
    }).map(function (n) {
        var d = new Date();
        d.setDate(d.getDate() - n);
        return (function (day, month, year, date) {
            return [day < 10 ? '0' + day : day, (month + 1) < 10 ? '0' + (month + 1) : (month + 1), year, date];
        })(d.getDate(), d.getMonth(), d.getFullYear(), d);
    });
}

async function getDailyReports(countDays) {
    let datos = [];
    try{
            getDailyPathsFiles(countDays).forEach(curretnPath => {
                try{
                    const data = fs.readFileSync(`${curretnPath}`)
                    datos.push(JSON.parse(data))
                }catch(err){
                    //aca en vez de null deberiamos inicializar todo vacio
                    datos.push(getDailySumarizedEmpty(curretnPath))
                    console.log("Error al leer archivo", curretnPath)
                }
            });
    }catch(err){
        console.log(err);
    }finally{
       return datos;
    }
}

async function getResumeToday() {
    let dailySummarized={};
    let chatsNumbers=[];
    let timesMessage=[];
    try{
        console.log(getFullPathToday())
        const jsonsInDir = fs.readdirSync(getFullPathToday()).filter(file =>path.extname(file) === '.json');
        dailySummarized.countMessages= jsonsInDir.length;
        dailySummarized.option0=0;
        dailySummarized.option1=0;
        dailySummarized.option2=0;
        dailySummarized.option3=0;
        dailySummarized.option4=0;
        dailySummarized.option5=0;
        dailySummarized.option6=0;
        dailySummarized.option7=0;
        dailySummarized.option8=0;
        dailySummarized.option9=0;
        dailySummarized.option10=0;
        dailySummarized.iosDevice=0;
        dailySummarized.androidDevice=0;
        dailySummarized.webDevice=0;
        dailySummarized.chatType=0;
        dailySummarized.imageType=0;
        dailySummarized.otherType=0;
        dailySummarized.nonResponse=0;
        dailySummarized.optionA=0;
        dailySummarized.optionB=0;
        dailySummarized.optionC=0;
        dailySummarized.optionD=0;
        dailySummarized.optionF=0;
        dailySummarized.countWapideloOrder=0;
        dailySummarized.nonResponseMessages=[];

        jsonsInDir.forEach(file => {
            const data = JSON.parse(fs.readFileSync(path.join(getFullPathToday(), file)).toString());
            timesMessage.push( new Date(data.timestamp));
            chatsNumbers.push(data.number);
            if(flow.STEP_0.includes(data.option))  dailySummarized.option0++;
            if(flow.STEP_1.includes(data.option))  dailySummarized.option1++;
            if(flow.STEP_2.includes(data.option))  dailySummarized.option2++;
            if(flow.STEP_3.includes(data.option))  dailySummarized.option3++;
            if(flow.STEP_4.includes(data.option))  dailySummarized.option4++;
            if(flow.STEP_5.includes(data.option))  dailySummarized.option5++;
            if(flow.STEP_6.includes(data.option))  dailySummarized.option6++;
            if(flow.STEP_7.includes(data.option))  dailySummarized.option7++;
            if(flow.STEP_8.includes(data.option))  dailySummarized.option8++;
            if(flow.STEP_9.includes(data.option))  dailySummarized.option9++;
            if(flow.STEP_10.includes(data.option)) dailySummarized.option10++;
            if(flow.STEP_A.includes(data.option)) dailySummarized.optionA++;
            if(flow.STEP_B.includes(data.option)) dailySummarized.optionB++;
            if(flow.STEP_C.includes(data.option)) dailySummarized.optionC++;
            if(flow.STEP_D.includes(data.option)) dailySummarized.optionD++;
            if(flow.STEP_F.includes(data.option)) dailySummarized.optionF++;
            if(data.option=="Recepcion Pedido") dailySummarized.countWapideloOrder++;
            if(data.description==="Sin respuesta"){
                dailySummarized.nonResponseMessages.push(data.option)
                dailySummarized.nonResponse++;
            }
            if(data.deviceType==="web") dailySummarized.webDevice++;
            if(data.deviceType==="ios") dailySummarized.iosDevice++;
            if(data.deviceType==="android") dailySummarized.androidDevice++;
            if(data.type==="image") dailySummarized.imageType++;
            if(data.type==="chat") dailySummarized.chatType++;
            if(data.type!="chat" && data.type!="image") dailySummarized.otherType++;
    
        });
        
        dailySummarized.countClients = chatsNumbers.filter((item,index)=>{
          return chatsNumbers.indexOf(item) === index;
        }).length
        dailySummarized.timesMessage= timesMessage;
        dailySummarized.steps = flow;
    }catch(err){
        console.log(err)
    }finally{
        return dailySummarized;
    }
}



function getFullPathToday() {
    const d = new Date();
    const day = d.getDate();
    const month = d.getMonth()+1;
    const year = d.getFullYear();
    return `./metrics/${year}/${month < 10 ? '0' + month : month}/${day < 10 ? '0' + day : day}` 
}

function getDailySumarizedEmpty(curretnPath){
    let dailySummarized = {};
    dailySummarized.countMessages=0;
    dailySummarized.countClients=0;
    dailySummarized.option0=0;
    dailySummarized.option1=0;
    dailySummarized.option2=0;
    dailySummarized.option3=0;
    dailySummarized.option4=0;
    dailySummarized.option5=0;
    dailySummarized.option6=0;
    dailySummarized.option7=0;
    dailySummarized.option8=0;
    dailySummarized.option9=0;
    dailySummarized.option10=0;
    dailySummarized.iosDevice=0;
    dailySummarized.androidDevice=0;
    dailySummarized.webDevice=0;
    dailySummarized.chatType=0;
    dailySummarized.imageType=0;
    dailySummarized.otherType=0;
    dailySummarized.nonResponse=0;
    dailySummarized.optionA=0;
    dailySummarized.optionB=0;
    dailySummarized.optionC=0;
    dailySummarized.optionD=0;
    dailySummarized.optionF=0;
    dailySummarized.countWapideloOrder=0;
    dailySummarized.nonResponseMessages=[];
    dailySummarized.date = `${curretnPath.split('/')[2]}-${curretnPath.split('/')[3]}-${curretnPath.split('/')[4]}`
    return dailySummarized;

}





