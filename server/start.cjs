// Passenger and other managed hosts import their startup file rather than
// executing it as argv[1]. This explicit entry starts the ESM application in both cases.
import('./app.mjs').then(({startSite})=>startSite()).catch(error=>{
  console.error('Site startup failed:',error.code??error.message);
  process.exitCode=1;
});
