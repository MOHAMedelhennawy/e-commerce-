import { app } from "./app";
import config from "./config/env";

const PORT = config.PORT;
const URL = config.URL;

app.listen(PORT, () => {
    console.log(`app running on ${URL}`);
})
