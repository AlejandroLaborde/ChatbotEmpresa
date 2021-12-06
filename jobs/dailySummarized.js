const flow = require('../flow/steps.json')
const fs = require('fs');
const path = require('path');
const { Worker, isMainThread, workerData } = require('worker_threads');
const { Console } = require('console');

const date= workerData.date;

let dailySummarized={};
let chatsNumbers=[];
let timesMessage=[];
try{
    

    const jsonsInDir = fs.readdirSync(getFullPath()).filter(file =>path.extname(file) === '.json');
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
    dailySummarized.date = getdateFile();

    jsonsInDir.forEach(file => {
        const data = JSON.parse(fs.readFileSync(path.join(getFullPath(), file)).toString());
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

}finally{
    console.log(dailySummarized)
    fs.writeFile(`${getFullPath()}/${getConcatDate()}-dailySummarized.json`,JSON.stringify(dailySummarized), function (err) {
        if (err) { console.log(err); }
    });
}

function getdateFile(){
    if( date.getDate() == 1){
         if((date.getMonth()+1) == 1 ){
             return `${getPreviousYear()}-12-${getPreviousDate()}` 
         }else{
             return `${getYear()}-${getPreviousMonth()}-${getPreviousDate()}` 
         }
     }else{
         return `${getYear()}-${getMonth()}-${getPreviousDate()}` 
     }
 } 



function getFullPath(){
    
    if( date.getDate() == 1){
        if((date.getMonth()+1) == 1 ){
            return `./metrics/${getPreviousYear()}/12/${getPreviousDate()}` 
        }else{
            return `./metrics/${getYear()}/${getPreviousMonth()}/${getPreviousDate()}` 
        }
    }else{
        return `./metrics/${getYear()}/${getMonth()}/${getPreviousDate()}` 
    }
} 

function getConcatDate(){
    if( date.getDate() == 1){
        if((date.getMonth()+1) == 1 ){
            return getPreviousYear().toString() + getPreviousMonth().toString()+ getPreviousDate().toString();
        }else{
            return getYear().toString() + getPreviousMonth().toString()+ getPreviousDate().toString()
        }
    }else{
        return getYear().toString() + getMonth().toString() + getPreviousDate().toString()
    }
}

function getYear(){
    return date.getFullYear();
}

function getPreviousYear(){
    return date.getFullYear() -1;
}

function getMonth(){
   
    return  (date.getMonth()+1 < 10) ? '0' + (date.getMonth()+1).toString() : (date.getMonth()+1).toString();
}

function getPreviousMonth(){
    if((date.getMonth()+1) == 1){
        return 12;
    }else{
        return (date.getMonth() < 10) ? '0' + date.getMonth().toString() : date.getMonth();
    }
    
}

function getPreviousDate(){
    let dateAux = date;
    dateAux.setDate(date.getDate());
    return  (dateAux.getDate() < 10) ? '0' + dateAux.getDate().toString() : dateAux.getDate()
}





