# コードと素材の利用条件

- 自作のゲームコード、音声生成スクリプト、その生成音、自作の造形や画面素材は [MIT](LICENSE) で利用できます。本家の運営や公式続編と誤認されないよう、公開時には独自のタイトルを推奨します。
- [Poly Haven](https://polyhaven.com/license) の岩、植物、木材、金属、空などの素材は CC0 です。出典の詳細は [制作資料](GAME.md) にあります。
- Three.js は Copyright 2010–2023 Three.js Authors、QR Code Generator for JavaScript は Copyright (c) 2009 Kazuhiko Arase。いずれも MIT です。配布時は各ファイルの表示と [MIT の許諾文](LICENSE) を保持してください。
- Sites 用プラグインと付属スタイルの表示は [OpenAI](scripts/vite/sites-vite-plugin.LICENSE) と [shadcn](vendor/shadcn-tailwind-4.13.0.LICENSE.md) を参照してください。npm の依存パッケージは各配布元の条件に従います。
- 紹介映像 `public/trailer.mp4` と `public/short.mp4` は原作の紹介用です。映像の音声には [ElevenLabs](https://elevenlabs.io/creative-terms) を使用しており、映像は上記の MIT 許諾の対象外です。音声を抽出して音源集として配布しないでください。独自作品を公開する際には映像、ポスター、字幕を自分のものに差し替えてください。

## Joy-Con 2

- Bluetooth の識別子、入力形式、初期化コマンド、振動パケットの仕様の確認に [Joycon2forMac](https://github.com/seitanmen/Joycon2forMac)（[MIT 表示](notices/Joycon2forMac.MIT.txt)）と [SDL](https://github.com/libsdl-org/SDL/blob/main/src/joystick/hidapi/SDL_hidapi_switch2.c)（[zlib 表示](notices/SDL.zlib.txt)）を参照しました。
- 通信仕様やセンサーの単位の照合には [joycon2android](https://github.com/JoeGeC/joycon2android/blob/main/docs/protocol.md)、[linux-switch2](https://github.com/novakpetya/linux-switch2/blob/main/PROTOCOL.md)、[switch2_controller_research](https://github.com/ndeadly/switch2_controller_research/blob/master/hid_reports.md) の公開資料も参照しました。姿勢の復元は実測に基づく独自実装です。
