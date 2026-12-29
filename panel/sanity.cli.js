import { defineCliConfig } from 'sanity/cli';
import { dataset, projectId } from './proyecto.js';

// El panel se publica con «npm run deploy» en https://peru-handmade.sanity.studio
export default defineCliConfig({
  api: { projectId, dataset },
  deployment: { appId: 'vnfu6orwvn6tt9bhf4acvey5', autoUpdates: false },
});
