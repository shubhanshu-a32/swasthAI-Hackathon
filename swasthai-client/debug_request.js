import axios from 'axios';
import FormData from 'form-data';

async function run() {
    try {
        const form = new FormData();
        form.append('message', 'mera pet kharab hai');
        form.append('language', 'hi');

        console.log("Sending multipart request with message: 'mera pet kharab hai'");
        const res = await axios.post('http://127.0.0.1:5001/swasthai-7a856/us-central1/chatWithAI', form, {
            headers: form.getHeaders()
        });
        console.log("Response Data:", res.data);
    } catch (e) {
        console.error("Error:", e.response ? e.response.data : e.message);
    }
}

run();
