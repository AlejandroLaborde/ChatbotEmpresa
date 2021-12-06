const { Console } = require('console');
const fs = require('fs');
const moment = require('moment');

module.exports = {


    saveData: function (number,option,description,deviceType,type) {
      
        let filePath = `${getFullPath()}/${getConcatDate()}-${number}-`;
        let aux = 1;
        let data = {};
        data.timestamp = moment().format('MM-DD-YYYY HH:mm:ss');
        data.number = number;
        data.option = option;
        data.description = description;
        data.type = type;
        data.deviceType = deviceType;
        while(fs.existsSync(filePath+aux+".json")){
            aux++;
        }
        filePath= filePath+aux+".json";
        if (!fs.existsSync(getFullPath())){
            fs.mkdirSync(getFullPath(),{ recursive: true });
            fs.writeFile(filePath,JSON.stringify(data), function (err) {
                if (err) { console.log(err); }
            });
        }else{
            fs.writeFile(filePath,JSON.stringify(data), function (err) {
                if (err) { console.log(err); }
            });
        }        
    },
    
};



function getFullPath() {
    return `./metrics/${getYear()}/${getMonth()}/${getDate()}`
}

function getYear() {
    return new Date().getFullYear();
}

function getMonth() {
    return (new Date().getMonth() + 1 < 10) ? '0' + (new Date().getMonth() + 1).toString() : new Date().getMonth() + 1;
}

function getDate() {

    return (new Date().getDate() < 10) ? '0' + new Date().getDate().toString() : new Date().getDate()
}

function getConcatDate() {
    return getYear().toString() + getMonth().toString() + getDate().toString()
}
