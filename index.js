import express from "express"
import mysql from "mysql"
import cors from "cors"
import { configDB } from "./configDB.js"

const db=mysql.createConnection(configDB)
const app=express()
app.use(cors())
app.use(express.json())
const port = 8000

app.get("/books/categories",(req,resp)=>{
    const sql = "SELECT id, name from categories order by name"
    db.query(sql,(err,res)=>{
        if(err){
            console.log(err);
            resp.status(500).json({error:"Adatbázis hiba!"})
        }else{
            resp.status(200).send(res)
        }
    })
})

app.get("/books/books",(req,resp)=>{
    const sql = "SELECT books.id, books.title,books.author,books.description,categories.name as category, books.cover,books.rating FROM books,categories WHERE books.category_id = categories.id"
    db.query(sql,(err,res)=>{
        if(err){
            console.log(err);
            resp.status(500).json({error:"Adatbázis hiba!"})
        }else{
            resp.status(200).send(res)
        }
    })
})

app.get("/books/categ/:categId",(req,resp)=>{
    const {categId} = req.params
    const sql = "SELECT books.id, books.title,books.author,books.description,categories.name as category, books.cover,books.rating FROM books,categories WHERE books.category_id = categories.id and categories.id = ? order by books.title"
    const values=[categId]
    db.query(sql,values,(err,res)=>{
        if(err){
            console.log(err);
            resp.status(500).json({error:"Adatbázis hiba!"})
        }else{
            resp.status(200).send(res)
        }
    })
})

app.get("/books/title/:searchedText",(req,resp)=>{
    const {searchedText} = req.params
    const sql = "SELECT books.id, books.title,books.author,books.description,categories.name as category, books.cover,books.rating FROM books,categories WHERE books.category_id = categories.id and instr(books.title,?)>0 order by books.title"
    console.log(sql,searchedText);
    
    const values=[searchedText]
    db.query(sql,values,(err,res)=>{
        if(err){
            console.log(err);
            resp.status(500).json({error:"Adatbázis hiba!"})
        }else{
            resp.status(200).send(res)
        }
    })
})

app.get("/books/author/:author",(req,resp)=>{
    const {author} = req.params
    const sql = "SELECT books.id, books.title,books.author,books.description,categories.name as category, books.cover,books.rating FROM books,categories WHERE books.category_id = categories.id and instr(books.author,?)>0 order by books.title"
    const values=[author]
    db.query(sql,values,(err,res)=>{
        if(err){
            console.log(err);
            resp.status(500).json({error:"Adatbázis hiba!"})
        }else{
            resp.status(200).send(res)
        }
    })
})

app.post("/books",(req,resp)=>{
    const {title,author,description,category_id,cover,rating} = req.body
    if(!title || !author || !description || !category_id|| !cover || !rating){
        return resp.status(400).json({error:"Minden mező kötelező!"})
    }
    const sql = "insert into books (title,author,description,category_id,cover,rating) values (?,?,?,?,?,?)"
    const values = [title,author,description,category_id,cover,rating]
    db.query(sql,values,(err,res)=>{
        if(err){
            console.log(err);
            resp.status(500).json({error:"Adatbázis hiba!"})
        }else{
            resp.status(200).send({id:res.insertId,title,author,description,category_id,cover,rating})
        }
    })
})

app.delete("/books/:id",(req,resp)=>{
    const {id} = req.params
    const sql = "DELETE from books where id=?"
    const values=[id]
    db.query(sql,values,(err,res)=>{
        if(err){
            console.log(err);
            return resp.status(500).json({error:"Adatbázis hiba!"})
        }
        if(res.affectedRows==0){
            return resp.status(404).json({error:"A megadott könyv nem létezik!"})
        }
        return resp.status(200).json({msg:"Sikeres törlés!"})
    })
})

app.put("/books/:id",(req,resp)=>{
    const {id} = req.params
    const {title,author,description,cover,rating} = req.body
        if(!title || !author || !description || !cover || !rating){
        return resp.status(400).json({error:"Minden mező kötelező!"})
    }
    const sql = "UPDATE books SET title = ?,author=?,description=?,cover=?,rating=? WHERE id = ?"
    const values = [title,author,description,cover,rating,id]
    db.query(sql,values,(err,res)=>{
        if(err){
            console.log(err);
            return resp.status(500).json({error:"Adatbázis hiba!"})
        }if(res.affectedRows==0){
            return resp.status(404).json({error:"A megadott könyv nem létezik!"})
        }else{
            //return resp.status(200).send(res)
            return resp.status(200).json({id:Number(id),title,author,description,cover,rating})
        }
    })
})

app.listen(port,()=>console.log(`server listening on port:${port}`))