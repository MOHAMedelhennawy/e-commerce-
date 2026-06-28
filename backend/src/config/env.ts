import path from 'path';
import dotenv from 'dotenv'
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ 
	path: path.resolve(__dirname, '../../../.env') 
});


const config = {
    JWT_SECRET: process.env.JWT_SECRET!,
    PORT: process.env.PORT!,
    URL: `http://localhost:${process.env.PORT}`
}

export default config;