const express = require("express") 

const app = express();  
const cors = require('cors')

const mongoose = require('mongoose')

const crypto = require('crypto').webcrypto;

globalThis.crypto = crypto

require('dotenv').config();

const PORT = 3000

app.use(cors());
app.use(express.json())

const blogSchema = new mongoose.Schema({

    title: {
        type: String,
        required: [true, "Title is required field"],
        trim: true,
        minlength: [5, "Title must be at least 5 character"]
    },

    content: {
        type: String,
        required: [true, "Content is required"],
        trim: true,
        maxlength: [600, "Content size is full"]
    },

    author: {
        type: String,
        required: [true, "Author is required"]
    },

    category: {
        type: String,
        required: [true, "Category is required"]
    }
},

    {
        timestamps: true
    },

);

const Blog = mongoose.model("Blogs", blogSchema);


// for create


app.post('/api/blogs', async (req, res) => {
    try {
        let newBlogBody = req.body
        let blog = await Blog.create(newBlogBody)
        res.status(201).json({
            message: 'Blog Created Successfully!!',
            data: blog
        })
    } catch (err) {
        if (err.name === 'ValidationError') {
            res.status(400).json({
                message: 'Validations Error',
                error: Object.values(err.error).map(e => e.message)
            })
        }
        else {
            res.status(500).json({
                message: "Server Issue"
            })
        }


    }
})

//for all


app.get('/api/blogs', async (req, res) => {
    try {
        let blogs = await Blog.find()
        res.status(200).json({
            message: 'Blogs fetched successfully!!!',
            data: blogs
        })
    } catch (err) {
        res.status(500).json({
            message: 'Server Issue'
        })
    }
})

//for single


app.get('/api/blogs/:id', async (req, res) => {
    try {
        let { id } = req.params
        let blog = await Blog.findById(id)

        if (!blog) {
            res.status(400).json({
                message: 'Blog Not Found'
            })
        }

        res.status(200).json({
            message: 'Blog found successfully!!!',
            data: blog
        })
    } catch (err) {
        if (err.name === 'CastError') {
            res.status(400).json({
                message: 'Invalid id format'
            })
        }

        else {
            res.status(500).json({
                message: 'Server Issue'
            })
        }
    }
})

//for update

app.patch('/api/blogs/:id', async (req, res) => {
    try {
        let { id } = req.params
        let body = req.body
        let blog = await Blog.findByIdAndUpdate(id, body, {
            new: true,
            runValidators: true,
            strict: true,
        })
        res.status(200).json({
            message: 'Blog Updated Successfully!!!',
            data: blog
        })
    } catch (err) {
        if (err.name === 'CastError') {
            res.status(400).json({
                message : 'Please Provide Valid Id'
            })
        } else if (err.name === 'ValidationError') {
            res.status(400).json({
                message : 'Please Provide Valid Data'
            })
        } else {
            res.status(500).json({
                message : 'Server Issue'
            })
        }
    }
})


//for delete


app.delete('/api/blogs/:id', async (req, res)=>{
    let {id} = req.params
    let blog = await Blog.findByIdAndDelete(id)

    if(!blog){
        res.status(400).json({
            message : `Blog is not found with id ${id} `
        })
    }

    res.status(200).json({
        message : 'Blog deleted successfully !!!',
        data : blog
    })
})



async function startServer() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MongoDb URI missing in env folder file")
        }

        await mongoose.connect(process.env.MONGODB_URI)
        console.log("Mongodb connected")

        app.listen(PORT, () => {
            console.log(`server is running on port ${PORT}`)
        })

    } catch (err) {
        console.log("Error", err.message)
        process.exit(1)
    }
}
startServer()