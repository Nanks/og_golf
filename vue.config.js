module.exports = {
  "transpileDependencies": [
    "vuetify"
  ],
  pwa: {
    name: 'golf.nanks',
    themeColor: '#858585',
    msTileColor: '#000000',
    appleMobileWebAppCapable: 'yes',
    appleMobileWebAppStatusBarStyle: 'black',

    //configure the workbox plugin
    workboxPluginMode: 'InjectManifest',
    workboxOptions: {
      // swSrc is required in InjectManifest mode.
      swSrc: './src/service-worker.js',
      // ...other Workbox options...
    }
  }
  // "PWA": {
  //   workboxPluginMode: 'InjectManifest',
  //   workboxOptions: {
  //       swSrc: 'src/service-worker.js'
  //   },
  //   themeColor: '#858585'
  // },
}