const express = require('express');
const cors = require('cors');
const nominaRoutes = require('./routes/nominaRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('API de nómina funcionando');
});

app.use('/api/nomina', nominaRoutes);
app.use('/api/admin', adminRoutes);

app.listen(3001, () => console.log('Backend corriendo en puerto 3001'));