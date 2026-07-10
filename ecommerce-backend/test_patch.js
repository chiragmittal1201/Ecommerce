const axios = require('axios');
axios.patch('http://localhost:8000/api/admin/products/6a3ba339b3bbd55b4647aa8a/images/6a3ba3f2b3bbd55b4647aa8b/primary')
  .then(res => console.log('Success:', res.data))
  .catch(e => console.log('Error:', e.response ? e.response.status + ' ' + JSON.stringify(e.response.data) : e.message));
