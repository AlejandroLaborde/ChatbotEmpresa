const fs = require('fs');
const Bree = require('bree');
const moment = require('moment');

let dateBefore = new Date()
dateBefore.setDate(dateBefore.getDate()-1);

module.exports = {


    saveData: function (number, option, description) {

        let filePath = `${getFullPath()}/${getConcatDate()}-${number}-`;
        let aux = 1;
        let data = {};
        data.timestamp = moment().format('MM-DD-YYYY HH:mm:ss');
        data.number = number;
        data.option = option;
        data.description = description;
        while (fs.existsSync(filePath + aux + ".json")) {
            aux++;
        }
        filePath = filePath + aux + ".json";
        if (!fs.existsSync(getFullPath())) {
            fs.mkdirSync(getFullPath(), { recursive: true });
            fs.writeFile(filePath, JSON.stringify(data), function (err) {
                if (err) { console.log(err); }
            });
        } else {
            fs.writeFile(filePath, JSON.stringify(data), function (err) {
                if (err) { console.log(err); }
            });
        }
    },

    runJobDailySummarized: function (date) {
        new Bree({jobs: [{name: 'dailySummarized',worker: {workerData: {date: date}}}]}).run('dailySummarized');
    },

    getDaysArray:function(start, end) {
        for(var arr=[],dt=new Date(start); dt<=end; dt.setDate(dt.getDate()+1)){
            arr.push(new Date(dt));
        }
        return arr;
    }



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


const bree = new Bree({
    jobs: [
        // Run clean logs job At 00:35 AM (with cron schedule)
        //{ name: 'dailySummarized', cron: '12 20 * * *' },
        // {
        //     name: 'dailySummarized', worker: {
        //         workerData: {
        //             date: dateBefore,
        //         }
        //     }
        // },
        // corre el primero de cada mes a las 3:00 AM
        {
            name: 'monthlySummarized', worker: {
                workerData: {
                    date: new Date().toString(),
                }
            }
        },
        // { name: 'monthlySummarized', cron: '00 03 1 * *' },
        { name: 'yearSummarized', cron: '36 00 * * *' }
    ]
});

bree.start();