import express from "express";
import bodyParser from "body-parser";
import mongoose from "mongoose";
import axios from "axios";

const app = express();
const port = 3000;

mongoose.connect("mongodb://127.0.0.1:27017/translateDB");

const translateSchema = new mongoose.Schema({
    code: String,
    language: String
});

const Language = mongoose.model("Language", translateSchema);

app.use(express.static("public"));
app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({extended: true}));

const encodedParams = new URLSearchParams();

const getMethod = {
    method: 'GET',
    url: 'https://google-translate113.p.rapidapi.com/api/v1/translator/support-languages',
    headers: {
      'X-RapidAPI-Key': '7eba196472msh1a8cbac1dab6549p185a13jsn815871368fa2',
      'X-RapidAPI-Host': 'google-translate113.p.rapidapi.com'
    }
};

const postMethod = {
    method: 'POST',
    url: 'https://google-translate113.p.rapidapi.com/api/v1/translator/text',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      'X-RapidAPI-Key': '7eba196472msh1a8cbac1dab6549p185a13jsn815871368fa2',
      'X-RapidAPI-Host': 'google-translate113.p.rapidapi.com'
    },
    data: encodedParams,
};

try{
    const result = await (await axios.request(getMethod)).data;
    for (let i = 0; i<result.length; i++){
        const lang = new Language({
            code: result[i].code,
            language: result[i].language
        });

        const found = await Language.findOne({language: lang.language});
        if (!found) {
            await lang.save().then(console.log("Data Saved Successfully !"))
        }
    }
} catch (err) {
    console.log("Error happened.");
}

const found = await Language.find();
console.log(`${found.length} languages.`);

app.get("/", async(req, res) => {
    const found = await Language.find();

    res.render("translate", {languages: found});
});

app.post("/translate", async(req, res) => {

    encodedParams.set('from', req.body.from);
    encodedParams.set('to', req.body.to);
    encodedParams.set('text', req.body.translateText);

    const found = await Language.find();
    const result = (await axios.request(postMethod)).data;

    res.render("translate", {languages: found, trans: result.trans, translateText: req.body.translateText, from: req.body.from, to: req.body.to});
})

app.listen(port, () => {
    console.log(`Listening on the port ${port}.`);
});