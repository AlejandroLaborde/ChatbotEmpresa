const tools = require("../tools.js");
const flow = require('../flow/steps.json')
const fs = require('fs');
const path = require('path');


let dailySummarized={};
let chatsNumbers=[];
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

    jsonsInDir.forEach(file => {
        const data = JSON.parse(fs.readFileSync(path.join(getFullPath(), file)).toString());
        chatsNumbers.push(data.number);
        if(flow.STEP_0.includes(data.option.toLowerCase()))  dailySummarized.option0++;
        if(flow.STEP_1.includes(data.option.toLowerCase()))  dailySummarized.option1++;
        if(flow.STEP_2.includes(data.option.toLowerCase()))  dailySummarized.option2++;
        if(flow.STEP_3.includes(data.option.toLowerCase()))  dailySummarized.option3++;
        if(flow.STEP_4.includes(data.option.toLowerCase()))  dailySummarized.option4++;
        if(flow.STEP_5.includes(data.option.toLowerCase()))  dailySummarized.option5++;
        if(flow.STEP_6.includes(data.option.toLowerCase()))  dailySummarized.option6++;
        if(flow.STEP_7.includes(data.option.toLowerCase()))  dailySummarized.option7++;
        if(flow.STEP_8.includes(data.option.toLowerCase()))  dailySummarized.option8++;
        if(flow.STEP_9.includes(data.option.toLowerCase()))  dailySummarized.option9++;
        if(flow.STEP_10.includes(data.option.toLowerCase())) dailySummarized.option10++;
        if(flow.STEP_A.includes(data.option.toLowerCase())) dailySummarized.optionA++;
        if(flow.STEP_B.includes(data.option.toLowerCase())) dailySummarized.optionB++;
        if(flow.STEP_C.includes(data.option.toLowerCase())) dailySummarized.optionC++;
        if(flow.STEP_D.includes(data.option.toLowerCase())) dailySummarized.optionD++;
        if(flow.STEP_F.includes(data.option.toLowerCase())) dailySummarized.optionF++;
        if(flow.STEP_Wapidelo1.includes(data.option)) dailySummarized.countWapideloOrder++;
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
}



function getFullPath(){
    if( new Date().getDate() == 1){
        return `./metrics/${getYear()}/${getPreviousMonth()}/${getPreviousDate()}` 
    }else{
        return `./metrics/${getYear()}/${getMonth()}/${getPreviousDate()}` 
    }
}

function getYear(){
    return new Date().getFullYear();
}

function getMonth(){
    return new Date().getMonth()+1;
}

function getPreviousMonth(){
    if((new Date().getMonth()+1) == 1){
        return 12;
    }else{
        return new Date().getMonth();
    }
    
}

function getDate(){
    return new Date().getDate();
}

function getPreviousDate(){
    return new Date().getDate() - 2;
}

function promiseAllP(items, block) {
    var promises = [];
    items.forEach(function(item,index) {
        promises.push( function(item,i) {
            return new Promise(function(resolve, reject) {
                return block.apply(this,[item,index,resolve,reject]);
            });
        }(item,index))
    });
    return Promise.all(promises);
} //promiseAll

function readFiles(dirname) {
    return new Promise((resolve, reject) => {
        fs.readdir(dirname, function(err, filenames) {
            if (err) return reject(err);
            promiseAllP(filenames,(filename,index,resolve,reject) =>  {
                fs.readFile(path.resolve(dirname, filename), 'utf-8', function(err, content) {
                    if (err) return reject(err);
                    return resolve({filename: filename, contents: content});
                });
            })
            .then(results => {
                return resolve(results);
            })
            .catch(error => {
                return reject(error);
            });
        });
  });
}




