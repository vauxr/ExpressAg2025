require('dotenv').config();
const express = require('express');
const bodyParser=require('body-parser');

const fs = require('fs');
const path=require('path');
const { resolve } = require('path/posix');
const usersFilePath=path.join(__dirname,'users.json');

const app= express();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({extended: true}));

const PORT = process.env.PORT || 3000;
console.log(PORT);

app.get('/',(req,res)=>{
res.send(`
    <h1>Curso Express JS</h1>
    <p>Esta es una aplicación de Node JS con Express JS</p>
    <p>Corre en el puerto ${PORT}</p>
    `);
});

app.get('/users/:id',(req,res)=>{
    const userId = req.params.id;
    res.send(`Información Usuario: ${userId}`)
});

app.get('/search',(req,res)=>{
    const terms=req.query.termino || 'No especificado';
    const category=req.query.categoria || 'Todas';
    res.send(`
        <h2>Resultados de Busqueda</h2>
        <p>Término: ${terms}</p>
        <p>Categoría: ${category}</p>
        `);
});

app.post('/form',(req,res)=>{
    const name=req.body.nombre || 'Anonimo';
    const email=req.body.email || 'No proporcionado';
    res.json({
        message: 'Datos Recibidos',
        data:{
            name,
            email
        }
    });
    
});

app.post('/api/data',(req,res)=>{
    const data=req.body;
    if(!data || Object.keys(data).length===0){
        return res.status(400).json({error: 'No se recibieron datos'});
    }
    res.status(201).json({
        message: 'Datos JSON Recibidos',
        data
    });
});

app.get('/users',(req,res)=>{
    fs.readFile(usersFilePath,'utf-8',(err,data)=>{
        if(err){
            return res.status(500).json({error: 'Error con la conexión de datos'});
        }
        const users=JSON.parse(data);
        res.json(users);
    })
});

app.post('/users',(req,res)=>{
    const newUser=req.body;
    fs.readFile(usersFilePath,'utf-8',(err,data)=>{
        if(err){
            return res.status(500).json({error: 'Error con conexión de datos'});

        }
        const users=JSON.parse(data);
        users.push(newUser);
        fs.writeFile(usersFilePath,JSON.stringify(users,null,2),(err)=>{
            if(err){
                return res.status(500).json({error: 'Error al guardar el Usuario'});
            }
            return res.status(201).json(newUser);
        })
    })
});

app.put('/users/:id',(req,res)=>{
    const userId=parseInt(req.params.id,10);
    const updatedUser=req.body;
    fs.readFile(usersFilePath,'utf-8',(err,data)=>{
        if(err){
            return res.status(500).json('Error con conexión de datos');
        }
        let users=JSON.parse(data);
        users=users.map(user=>user.id===userId ? {...user,...updatedUser}:user);        
        fs.writeFile(usersFilePath,JSON.stringify(users,null,2),(err)=>{
            if(err){
                return res.status(500).json({ error: 'Error al actualizar el Usuario.'});                
            }
            res.json(updatedUser);
        });

    });
});

app.listen(PORT, ()=>{
 console.log(`Servidor: http://localhost:${PORT}`);
});