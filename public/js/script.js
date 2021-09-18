let codigoQR = "";
const emptyCode = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHQAAAB0CAYAAABUmhYnAAAAAklEQVR4AewaftIAAAKoSURBVO3BQW7sWAwEwSxC979yjpdcPUCQuv3NYUT8wRqjWKMUa5RijVKsUYo1SrFGKdYoxRqlWKMUa5RijVKsUYo1SrFGKdYoFw8l4ZtUuiQ8oXKShG9SeaJYoxRrlGKNcvEylTcl4USlS8InqbwpCW8q1ijFGqVYo1x8WBLuULkjCZ3KHUnoVO5Iwh0qn1SsUYo1SrFGufjjVLokdCr/J8UapVijFGuUi+GS8H9SrFGKNUqxRrn4MJVPSsKJSpeEN6n8S4o1SrFGKdYoFy9Lwm9S6ZLQqXRJuCMJ/7JijVKsUYo1ysVDKr9JpUtCp/KEyl9SrFGKNUqxRrl4KAmdSpeETuWOJJyoPKFyRxI6lZMkdCpdEjqVJ4o1SrFGKdYoF1+WhE7lRKVLQpeETuUkCZ1Kl4QTlS4J/5JijVKsUYo1ysXLknCickcSTlROknCShBOVO1R+U7FGKdYoxRrl4sNUuiScqHQqJ0noVDqVLgmdSpeEkyR0Kl0SOpVvKtYoxRqlWKPEH7woCScqXRLuULkjCU+onCShU/lNxRqlWKMUa5T4gz8sCScqdyShU+mScIfKNxVrlGKNUqxRLh5KwjepfFMSOpUuCSdJ6FS6JHQqTxRrlGKNUqxRLl6m8qYknKh0SbgjCZ3KSRJOVE6S0Km8qVijFGuUYo1y8WFJuEPlm1S6JJyonCShU/mmYo1SrFGKNcrFcEk4UXkiCZ3KiconFWuUYo1SrFEu/rgkdConSeiScKJyRxKeUHmiWKMUa5RijXLxYSqfpNIl4Q6VLgldEjqVO1S+qVijFGuUYo1y8bIkfFMSOpWTJHRJ+E1J6FSeKNYoxRqlWKPEH6wxijVKsUYp1ijFGqVYoxRrlGKNUqxRijVKsUYp1ijFGqVYoxRrlGKN8h9q4PryznD2sgAAAABJRU5ErkJggg==";
let totalTime=0;
let clientReady=document.getElementById( "clientReady" ).value === 'true';
let otraSession = document.getElementById( "session" ).value === 'true';
function updateQR(){
    fetch("/codigo").then(resp=>{
        resp.json().then(codigo=>{
            
            if(codigo !=null && codigo.src !=null){
                document.getElementById("waqrcode").src = codigo.src;
                codigoQR=codigo.src;
                otraSession = codigo.otraSession;
            }
            
        }).catch(err=>{
            console.log(err)
        })
    }).catch(err=>{
        console.log(err)
    })
}

function actualizaQR(){
    fetch("/codigo").then(resp=>{
        resp.json().then(codigo=>{
            if(codigo.clientReady){
                window.location.href = "/inicio";
                codigoQR= emptyCode;
                otraSession = codigo.otraSession;
                clientReady=codigo.clientReady
            }else{
                if(codigo.src != emptyCode){
                    document.getElementById("waqrcode").src = codigo.src;
                    codigoQR=codigo.src;
                    otraSession = codigo.otraSession;
                    clientReady=codigo.clientReady
                    console.log(codigoQR)
                }
            }
        })        
    }).catch(err=>{
        console.log(err)
    })
}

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
    }).finally( ()=>{
        otraSession = false;
        window.location.href = "/inicio";    
    })
}

function actualizaEstado(){
    window.location.href = "/inicio";  
}


function actualizaaa(){
    if(totalTime<30000){
        if( codigoQR!=emptyCode && !otraSession && !clientReady ) {
            console.log( "Entro aca?" );
            actualizaQR();
        } 
    }
    // if(codigoQR!=emptyCode && !otraSession && clientReady){
    //     actualizaQR();
    // }
    totalTime+=4000;
    console.log(totalTime,codigoQR!=emptyCode,otraSession,clientReady);
                                    //true            false        true
}

setInterval(actualizaaa,4000);

