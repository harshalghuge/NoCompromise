const multer = require("multer");

const storage = multer.diskStorage({
    destination:function(req, file, cb){
        cb(null, "uploads/");
    },
    filename: function(req,file,cb){
        cb(null, Date.now() + "-" + file.originalname);
    },
});

const upload = multer({ storage });

app.post("/upload", upload.single("image"), (req,res)=>{
    res.send("Image uploaded");
});