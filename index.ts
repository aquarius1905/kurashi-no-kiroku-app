import "./src/lib/quietExpoGo"; // ほかの import より先に読み込む
import { registerRootComponent } from "expo";

import App from "./App";

// registerRootComponent は AppRegistry.registerComponent('main', () => App) を呼ぶ。
// Expo Go で開いても、ビルドしたアプリで開いても、実行環境が正しく整うようにしてくれる
registerRootComponent(App);
