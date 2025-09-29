const db = require('../config/db');
const bcrypt = require('bcrypt'); //for password hashing
const jwt = require('jsonwebtoken'); //for jwt token
require('dotenv').config(); //to use environment variables

//function to register a new user

const registerUser = async (req,res) => {
    const {name,email,password} = req.body;

    //check if the user already exists
    db.query('SELECT * FROM users WHERE email = ?',[email], async (err,results)=>{
        if(err) return res.status(500).json({error:err});

        if(results.length > 0){
            return res.status(400).json({message:'User already exists'});
        }

        const hashedPassword = await bcrypt.hash(password,10);

        db.query(
            'INSERT INTO users (name,email,password) VALUES (?,?,?)',
            [name,email,hashedPassword],
            (err,result)=>{
                if(err) return res.status(500).json({error:err});

                return res.status(201).json({message:'User Registered Successfully'})
            }
        );
    });
};




//function to login a user
const loginUser = (req,res) => {
    const{email,password} = req.body;

    //check if user exists in db
    db.query('SELECT * FROM users WHERE email = ?', [email],async (err,results) => {
        if(err) return res.status(500).json({error:err});

        if(results.length === 0){
            return res.status(400).json({message:'Invalid Credentials'});
        }
        
        const user = results[0];

        //comparing provided password with stored password
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(400).json({message:'Invalid Credentials'});
        }

        //creating jwt token
        const token = jwt.sign({id: user.id, name: user.name }, process.env.JWT_SECRET,{
            expiresIn: '1d'
        });

        //return token and user info except password
        res.json({
            message: 'Login Successfull',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    });
};

module.exports = { registerUser, loginUser };