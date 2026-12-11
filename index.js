import express from 'express';
import fs from 'fs/promises';

const PORT = 3000;
const app = express();
app.use(express.json());

app.get("/zaposlenici", async(req,res) => {
   try{
    const data = await fs.readFile('data/zaposlenici.json', 'utf-8');
    let zaposlenici = JSON.parse(data);

    const pozicija = req.query.pozicija;
    if(pozicija !== undefined){
        if(typeof pozicija !== "string" || pozicija.trim() === ""){
            return res.status(400).json({
                poruka: "Pozicija mora biti string."
            })
        }
        zaposlenici = zaposlenici.filter(p => p.pozicija === pozicija);
    }

    const min_staza = Number(req.query.godine_staža_min);
    if(req.query.godine_staža_min !== undefined){
        if(Number.isNaN(min_staza)){
            return res.status(400).json({
                poruka: "Minimalne godine staža moraju biti broj."
            })
        }
        zaposlenici = zaposlenici.filter(p => p.godine_staža >= min_staza);
    }

    const max_staza = Number(req.query.godine_staža_max);
    if(req.query.godine_staža_max !== undefined){
        if(Number.isNaN(max_staza)){
            return res.status(400).json({
                poruka: "Maksimalne godine staža moraju biti broj."
            })
        }
        zaposlenici = zaposlenici.filter(p => p.godine_staža <= max_staza);
    }

    const sortiranje = req.query.sortiraj_po_godinama;
    if(sortiranje !== undefined){
        if(sortiranje === "uzlazno"){
            zaposlenici.sort((a,b) => a.godine_staža - b.godine_staža);
        }
        else if(sortiranje === "silazno"){
            zaposlenici.sort((a,b) => b.godine_staža - a.godine_staža);
        }
        else{
            return res.status(400).json({
                poruka: "Sortiranje mora biti uzlazno ili silazno."
            })
        }
    }

    if(zaposlenici.length === 0){
        return res.status(404).send({
            poruka: `Nema zaposlenika.`
        })
    }

    return res.status(200).json(zaposlenici);
   }
   catch(error){
    console.log(error);
    return res.status(500).json({
        poruka: `Greška priliko čitanja jsona zaposlenika.`
    })
   }
});

app.get("/zaposlenici/:id", async(req,res) => {
    try{
        const id = Number(req.params.id);
        if(Number.isNaN(id)){
            return res.status(400).send({
                poruka: `ID mora bit borj!`
            })
        }
        const data = await fs.readFile('data/zaposlenici.json', 'utf-8');
        const zaposlenici = JSON.parse(data);
        const postojiLi = zaposlenici.find(d => Number(d.id) === (id))
        if(postojiLi){
            return res.status(200).json(postojiLi);
        }
    
        if(!postojiLi){
            return res.status(404).send({
                poruka: `Zaposlenik sa id-em ${id} ne postoji u bazi podataka.`
            })
        }

    }catch(error){
        console.log(error);
        return res.status(500).json({
        poruka: `Greška priliko čitanja jsona zaposlenika.`
    })
    }
});

app.post("/zaposlenici", async(req,res) => {
    try{
        const params = req.body;
        const parametri = ["ime", "prezime", "godine_staža", "pozicija"];
        if(!params || parametri.some(kljuc => !Object.keys(params).includes(kljuc))){
            return res.status(400).send({
                poruka: "Svi ključevi su obavezni"
            })
        }
        if(typeof params.ime !== "string" || typeof params.prezime !== "string"){
            return res.status(400).json({
                poruka: "Ime i prezime moraju biti stringovi."
            })
        }
        if(typeof params.godine_staža !== "number"){
            return res.status(400).json({
                poruka: "Godine staža moraju biti broj."
            })
        }
        if(typeof params.pozicija !== "string"){
            return res.status(400).json({
                poruka: "Pozicija mora biti string."
            })
        }

        let maxId = 0;
        const data = await fs.readFile('data/zaposlenici.json', 'utf-8');
        const zaposlenici = JSON.parse(data);
        if(zaposlenici.length === 0){
            maxId = 1; 
        }
        for (const zaposlenik of zaposlenici) {
            if (zaposlenik.id > maxId) {
                maxId = zaposlenik.id;
            }
        }
        maxId += 1;
        const newZaposlenik = {
            id: maxId,
            ime: params.ime,
            prezime: params.prezime,
            godine_staža: params.godine_staža,
            pozicija: params.pozicija
        }
        zaposlenici.push(newZaposlenik);
        const jsonTekst = JSON.stringify(zaposlenici, null, 2);
        await fs.writeFile('data/zaposlenici.json', jsonTekst, 'utf-8');

        return res.status(201).json(newZaposlenik);
    }
    catch(error){
        return res.status(500).json({
            poruka: `Greška prilikom dodavanja novog zaposlenika.`
        })
    }
})

app.listen(PORT, () => {
    console.log(`Aplikacija je pokrenuta na portu ${PORT}.`)
});