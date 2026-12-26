## .env

PORT= \
MONGODB_URI= \
POSTGRES_URI= \
JWT_SECRET= \
NODE_ENV=

## Test ReactJS:

npm install \
npm install --prefix viewsReactJS \
npm run dev:all:react

## Test VueJS:

npm install \
npm install --prefix viewsVueJS \
npm run dev:all:vue

## Test Angular:

npm install \
npm install --prefix viewsAngular \
npm run dev:all:angular

## Test Svelte:

npm install \
npm install --prefix viewsSvelte \
npm run dev:all:svelte

## Test ReactNative:

First terminal: \
\
npm install \
cd viewsReactNative \
npm install \
npm run android \
npm start \
\
Second terminal: \
npm run dev:all \
\
Third terminal: \
Do this first if your drive is encrypted: \
cd viewsReactNative/android \
./gradlew clean \
cd viewsReactNative \
mv node_modules/react-native-screens/android/build /tmp/react-native-screens-build \
ln -s /tmp/react-native-screens-build node_modules/react-native-screens/android/build \
cd viewsReactNative \
rm -rf node_modules/react-native-screens/android/build \
rm -rf /tmp/rnscreens-build \
mkdir -p /tmp/rnscreens-build \
ln -s /tmp/rnscreens-build node_modules/react-native-screens/android/build \

If not encrypted then just go straight to build: \
cd viewsReactNative/android \
./gradlew assembleDebug \
\
Open Android Studio at /viewsReactNative/android \
Run emulator
