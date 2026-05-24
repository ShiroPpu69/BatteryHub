const storageKey = "batteryhub.v0.2";
const previousStorageKey = "batteryhub.v0.1";

const defaults = {
  mockMode: true,
  settings: {
    language: "en",
    lowThreshold: 20,
    staleTimeout: 90,
    offlineTimeout: 240,
    minimizeToTray: true,
    startOnBoot: false,
    enableAccessories: true,
    accessoryScanInterval: 120,
    showUnsupportedAccessories: true,
    enableGamepads: true,
    gamepadScanInterval: 60,
    gamepadLowThreshold: 20,
    showUnsupportedGamepads: true
  },
  devices: [],
  accessories: [],
  gamepads: [],
  history: {},
  lastAccessoryScanAt: null,
  scanStatus: {
    accessories: { state: "idle", message: "Windows accessory scan has not run yet." },
    gamepads: { state: "idle", message: "Gamepad scan has not run yet." }
  }
};

const translations = {
  en: {
    appName: "BatteryHub",
    brandSubtitle: "Android battery status, locally.",
    navDashboard: "Dashboard",
    navAdd: "Add device",
    navDiagnostics: "Diagnostics",
    navSettings: "Settings",
    privacyTitle: "Battery status only",
    privacyBody: "No cloud account, notification sync, SMS, contacts, photos, files, camera, or microphone access.",
    consoleEyebrow: "LOCAL POWER STATUS CONSOLE",
    mockMode: "Mock mode",
    scanAccessories: "Scan Accessories",
    scanGamepads: "Scan Gamepads",
    refresh: "Refresh",
    metricTotal: "TOTAL DEVICES",
    metricOnline: "ONLINE",
    metricLow: "LOW POWER",
    metricOffline: "OFFLINE",
    metricLastSync: "LAST SYNC",
    agentEyebrow: "BatteryHub Agent",
    androidDevices: "Android Devices",
    windowsConnected: "Windows connected",
    accessories: "Accessories",
    controllerBattery: "Controller battery",
    gamepads: "Gamepads",
    emptyTitle: "No power modules connected",
    emptyBody: "Pair an Android Agent or scan supported Windows accessories.",
    addAndroidDevice: "Add Android device",
    addIntro: "Open BatteryHub Agent on Android, then enter the local endpoint shown on the pairing screen.",
    deviceName: "Device name",
    localEndpoint: "Local endpoint",
    pairingToken: "Pairing token",
    pairDevice: "Pair device",
    pairingBoundaries: "Pairing boundaries",
    boundaryLocal: "Local network only",
    boundaryBattery: "Battery percentage, charging state, temperature, health, and update time",
    boundaryNoControl: "No phone control, notifications, files, contacts, SMS, photos, camera, or microphone",
    backDashboard: "Back to dashboard",
    language: "Language",
    languageHelp: "Choose the display language for BatteryHub.",
    lowThreshold: "Android/accessory low battery threshold",
    lowThresholdHelp: "Cards below this percentage show LOW POWER and can trigger a native notification.",
    staleTimeout: "Stale timeout seconds",
    staleTimeoutHelp: "After this many seconds without a fresh reading, BatteryHub marks a device as STALE.",
    offlineTimeout: "Offline timeout seconds",
    offlineTimeoutHelp: "After this many seconds without contact, supported battery devices become OFFLINE.",
    minimizeToTray: "Minimize to tray",
    startOnBoot: "Start on boot",
    enableAccessories: "Enable accessory battery monitoring",
    enableAccessoriesHelp: "Scans Windows-connected Bluetooth/HID devices that expose battery data.",
    accessoryScanInterval: "Accessory scan interval seconds",
    accessoryScanIntervalHelp: "Shorter intervals update faster but may make Windows device scanning feel heavier.",
    showUnsupportedAccessories: "Show unsupported accessories",
    showUnsupportedAccessoriesHelp: "Show connected devices where Windows exposes presence but no battery percentage.",
    enableGamepads: "Enable gamepad battery monitoring",
    enableGamepadsHelp: "Scans supported controllers through Windows/HID-visible device properties.",
    gamepadScanInterval: "Gamepad scan interval seconds",
    gamepadScanIntervalHelp: "Used for controller battery refreshes and unavailable-state checks.",
    gamepadLowThreshold: "Gamepad low battery threshold",
    gamepadLowThresholdHelp: "Separate threshold for controllers because gamepad battery estimates are often coarse.",
    showUnsupportedGamepads: "Show unsupported gamepads",
    showUnsupportedGamepadsHelp: "Show detected controllers even when their battery value is not exposed.",
    saveSettings: "Save settings",
    details: "Details",
    dashboard: "Dashboard",
    addDevice: "Add device",
    settings: "Settings",
    diagnostics: "Diagnostics",
    diagnosticsTitle: "Diagnostics",
    diagnosticsIntro: "Inspect scan timing, battery source reliability, and why a device may be unavailable or stale.",
    diagnosticsScan: "Scan pipeline",
    diagnosticsDevices: "Device source report",
    noDiagnostics: "No devices have been scanned yet.",
    deviceDetail: "Device detail",
    deviceNotFound: "Device not found",
    deviceNotFoundBody: "This device may have been removed, filtered, or mock mode may be off.",
    recentHistory: "Recent battery history",
    noHistory: "No history yet",
    statusUnsupported: "Unsupported",
    statusConnected: "Connected",
    statusOnline: "Online",
    statusStale: "Stale",
    statusOffline: "Offline",
    batteryDataNotReported: "Battery data not reported",
    batteryNotDevice: "Battery not reported by this device.",
    batteryNotController: "Battery not reported by this controller.",
    accessoriesIdle: "Windows accessory scan has not run yet.",
    gamepadsIdle: "Gamepad scan has not run yet.",
    accessoriesScanning: "Scanning Windows Bluetooth/HID battery providers...",
    gamepadsScanning: "Scanning Windows controller battery providers...",
    accessoriesDisabled: "Accessory monitoring is disabled in Settings.",
    gamepadsDisabled: "Gamepad monitoring is disabled in Settings.",
    accessoriesError: "Accessory scan failed. Windows did not return readable device battery data.",
    gamepadsError: "Gamepad scan failed. Battery data may be locked by another app or hidden by the driver.",
    accessoriesDone: "Windows provider found {supported}/{total} accessories with battery data. Unsupported devices are shown only when enabled.",
    accessoriesNone: "No Windows-connected accessory battery data found. Some devices expose battery only to vendor software or Windows Settings.",
    gamepadsDone: "Windows provider found {supported}/{total} gamepads with battery data.",
    gamepadsNone: "No supported gamepad battery data found. Steam is not used, and some drivers do not expose controller battery to Windows.",
    invalidEndpoint: "Enter a valid local endpoint, for example http://192.168.1.42:8787.",
    lowGamepad: "{name} battery low: {battery}%",
    lowAccessory: "{name} accessory battery low: {battery}%",
    lowDevice: "{name} battery low: {battery}%",
    offlineBanner: "{name} is offline. Last update was {time}.",
    staleBanner: "{name} has stale data. Last update was {time}.",
    secondsAgo: "{value}s ago",
    minutesAgo: "{value}m ago",
    hoursAgo: "{value}h ago"
  },
  zh: {
    appName: "BatteryHub",
    brandSubtitle: "本地 Android 电量状态。",
    navDashboard: "仪表盘",
    navAdd: "添加设备",
    navSettings: "设置",
    privacyTitle: "只看电量状态",
    privacyBody: "无云账号、通知同步、短信、联系人、照片、文件、相机或麦克风访问。",
    consoleEyebrow: "本地电源状态控制台",
    mockMode: "演示模式",
    scanAccessories: "扫描配件",
    scanGamepads: "扫描手柄",
    refresh: "刷新",
    metricTotal: "设备总数",
    metricOnline: "在线",
    metricLow: "低电量",
    metricOffline: "离线",
    metricLastSync: "最近同步",
    agentEyebrow: "BatteryHub Agent",
    androidDevices: "Android 设备",
    windowsConnected: "Windows 已连接",
    accessories: "配件",
    controllerBattery: "手柄电量",
    gamepads: "游戏手柄",
    emptyTitle: "未连接电源模块",
    emptyBody: "配对 Android Agent，或扫描支持的 Windows 配件。",
    addAndroidDevice: "添加 Android 设备",
    addIntro: "打开手机上的 BatteryHub Agent，然后输入配对页面显示的本地地址。",
    deviceName: "设备名称",
    localEndpoint: "本地地址",
    pairingToken: "配对令牌",
    pairDevice: "配对设备",
    pairingBoundaries: "配对边界",
    boundaryLocal: "仅限本地网络",
    boundaryBattery: "电量百分比、充电状态、温度、健康状态和更新时间",
    boundaryNoControl: "不控制手机，不读取通知、文件、联系人、短信、照片、相机或麦克风",
    backDashboard: "返回仪表盘",
    language: "语言",
    languageHelp: "选择 BatteryHub 的显示语言。",
    lowThreshold: "Android/配件低电量阈值",
    lowThresholdHelp: "低于该百分比的卡片会显示低电量，并可触发系统通知。",
    staleTimeout: "数据过期秒数",
    staleTimeoutHelp: "超过该秒数没有新读数时，设备会标记为数据过期。",
    offlineTimeout: "离线秒数",
    offlineTimeoutHelp: "超过该秒数无法联系时，支持电量读取的设备会标记为离线。",
    minimizeToTray: "最小化到托盘",
    startOnBoot: "开机启动",
    enableAccessories: "启用配件电量监控",
    enableAccessoriesHelp: "扫描 Windows 已连接且暴露电量的蓝牙/HID 设备。",
    accessoryScanInterval: "配件扫描间隔秒数",
    accessoryScanIntervalHelp: "间隔越短更新越快，但 Windows 设备扫描可能更重。",
    showUnsupportedAccessories: "显示不支持的配件",
    showUnsupportedAccessoriesHelp: "显示 Windows 能看到但没有暴露电量百分比的设备。",
    enableGamepads: "启用手柄电量监控",
    enableGamepadsHelp: "通过 Windows/HID 可见的设备属性扫描支持的控制器。",
    gamepadScanInterval: "手柄扫描间隔秒数",
    gamepadScanIntervalHelp: "用于刷新手柄电量和不可用状态。",
    gamepadLowThreshold: "手柄低电量阈值",
    gamepadLowThresholdHelp: "手柄电量通常比较粗略，所以单独设置阈值。",
    showUnsupportedGamepads: "显示不支持的手柄",
    showUnsupportedGamepadsHelp: "即使无法读取电量，也显示检测到的控制器。",
    saveSettings: "保存设置",
    details: "详情",
    dashboard: "仪表盘",
    addDevice: "添加设备",
    settings: "设置",
    deviceDetail: "设备详情",
    deviceNotFound: "未找到设备",
    deviceNotFoundBody: "设备可能已移除、被筛选，或演示模式已关闭。",
    recentHistory: "最近电量历史",
    noHistory: "暂无历史",
    statusUnsupported: "不支持",
    statusConnected: "已连接",
    statusOnline: "在线",
    statusStale: "过期",
    statusOffline: "离线",
    batteryDataNotReported: "未上报电量数据",
    batteryNotDevice: "该设备未向 Windows 上报电量。",
    batteryNotController: "该手柄未向 Windows 上报电量。",
    accessoriesIdle: "尚未运行 Windows 配件扫描。",
    gamepadsIdle: "尚未运行手柄扫描。",
    accessoriesScanning: "正在扫描 Windows 蓝牙/HID 电量来源...",
    gamepadsScanning: "正在扫描 Windows 手柄电量来源...",
    accessoriesDisabled: "配件监控已在设置中关闭。",
    gamepadsDisabled: "手柄监控已在设置中关闭。",
    accessoriesError: "配件扫描失败。Windows 没有返回可读的设备电量数据。",
    gamepadsError: "手柄扫描失败。电量数据可能被其他应用占用，或被驱动隐藏。",
    accessoriesDone: "Windows Provider 找到 {supported}/{total} 个带电量数据的配件。不支持的设备只在开启后显示。",
    accessoriesNone: "未找到 Windows 已连接配件的电量数据。有些设备只向厂商软件或 Windows 设置暴露电量。",
    gamepadsDone: "Windows Provider 找到 {supported}/{total} 个带电量数据的手柄。",
    gamepadsNone: "未找到支持的手柄电量数据。BatteryHub 不使用 Steam，部分驱动不会向 Windows 暴露手柄电量。",
    invalidEndpoint: "请输入有效的本地地址，例如 http://192.168.1.42:8787。",
    lowGamepad: "{name} 手柄电量低：{battery}%",
    lowAccessory: "{name} 配件电量低：{battery}%",
    lowDevice: "{name} 电量低：{battery}%",
    offlineBanner: "{name} 已离线。上次更新是 {time}。",
    staleBanner: "{name} 数据已过期。上次更新是 {time}。",
    secondsAgo: "{value} 秒前",
    minutesAgo: "{value} 分钟前",
    hoursAgo: "{value} 小时前"
  },
  ja: {
    appName: "BatteryHub",
    brandSubtitle: "Android のバッテリー状態をローカルで表示。",
    navDashboard: "ダッシュボード",
    navAdd: "デバイス追加",
    navSettings: "設定",
    privacyTitle: "バッテリー状態のみ",
    privacyBody: "クラウドアカウント、通知同期、SMS、連絡先、写真、ファイル、カメラ、マイクへのアクセスはありません。",
    consoleEyebrow: "ローカル電源ステータスコンソール",
    mockMode: "モックモード",
    scanAccessories: "アクセサリをスキャン",
    scanGamepads: "ゲームパッドをスキャン",
    refresh: "更新",
    metricTotal: "総デバイス数",
    metricOnline: "オンライン",
    metricLow: "低電力",
    metricOffline: "オフライン",
    metricLastSync: "最終同期",
    agentEyebrow: "BatteryHub Agent",
    androidDevices: "Android デバイス",
    windowsConnected: "Windows 接続",
    accessories: "アクセサリ",
    controllerBattery: "コントローラー電量",
    gamepads: "ゲームパッド",
    emptyTitle: "電源モジュールが接続されていません",
    emptyBody: "Android Agent をペアリングするか、対応する Windows アクセサリをスキャンしてください。",
    addAndroidDevice: "Android デバイスを追加",
    addIntro: "Android で BatteryHub Agent を開き、ペアリング画面に表示されたローカルエンドポイントを入力します。",
    deviceName: "デバイス名",
    localEndpoint: "ローカルエンドポイント",
    pairingToken: "ペアリングトークン",
    pairDevice: "ペアリング",
    pairingBoundaries: "ペアリングの範囲",
    boundaryLocal: "ローカルネットワークのみ",
    boundaryBattery: "バッテリー残量、充電状態、温度、健康状態、更新時刻",
    boundaryNoControl: "スマホ操作、通知、ファイル、連絡先、SMS、写真、カメラ、マイクへのアクセスなし",
    backDashboard: "ダッシュボードへ戻る",
    language: "言語",
    languageHelp: "BatteryHub の表示言語を選択します。",
    lowThreshold: "Android/アクセサリ低電量しきい値",
    lowThresholdHelp: "この値を下回るカードは低電力として表示され、通知を送信できます。",
    staleTimeout: "ステール判定秒数",
    staleTimeoutHelp: "新しい読み取りがないままこの秒数を超えると STALE と表示します。",
    offlineTimeout: "オフライン判定秒数",
    offlineTimeoutHelp: "この秒数を超えて接続できない対応デバイスは OFFLINE になります。",
    minimizeToTray: "トレイに最小化",
    startOnBoot: "起動時に開始",
    enableAccessories: "アクセサリ電量監視を有効化",
    enableAccessoriesHelp: "電量を公開する Windows 接続の Bluetooth/HID デバイスをスキャンします。",
    accessoryScanInterval: "アクセサリスキャン間隔秒数",
    accessoryScanIntervalHelp: "短い間隔ほど更新は速くなりますが、Windows のデバイススキャンが重くなる場合があります。",
    showUnsupportedAccessories: "非対応アクセサリを表示",
    showUnsupportedAccessoriesHelp: "Windows には見えるが電量を公開しないデバイスを表示します。",
    enableGamepads: "ゲームパッド電量監視を有効化",
    enableGamepadsHelp: "Windows/HID で見えるデバイス属性から対応コントローラーをスキャンします。",
    gamepadScanInterval: "ゲームパッドスキャン間隔秒数",
    gamepadScanIntervalHelp: "コントローラー電量と利用不可状態の更新に使用します。",
    gamepadLowThreshold: "ゲームパッド低電量しきい値",
    gamepadLowThresholdHelp: "コントローラーの電量推定は粗いことがあるため、別しきい値にしています。",
    showUnsupportedGamepads: "非対応ゲームパッドを表示",
    showUnsupportedGamepadsHelp: "電量を読めなくても検出されたコントローラーを表示します。",
    saveSettings: "設定を保存",
    details: "詳細",
    dashboard: "ダッシュボード",
    addDevice: "デバイス追加",
    settings: "設定",
    deviceDetail: "デバイス詳細",
    deviceNotFound: "デバイスが見つかりません",
    deviceNotFoundBody: "削除、フィルター、またはモックモードがオフの可能性があります。",
    recentHistory: "最近のバッテリー履歴",
    noHistory: "履歴はありません",
    statusUnsupported: "非対応",
    statusConnected: "接続済み",
    statusOnline: "オンライン",
    statusStale: "ステール",
    statusOffline: "オフライン",
    batteryDataNotReported: "バッテリーデータ未報告",
    batteryNotDevice: "このデバイスはバッテリーを報告していません。",
    batteryNotController: "このコントローラーはバッテリーを報告していません。",
    accessoriesIdle: "Windows アクセサリスキャンはまだ実行されていません。",
    gamepadsIdle: "ゲームパッドスキャンはまだ実行されていません。",
    accessoriesScanning: "Windows Bluetooth/HID 電量プロバイダーをスキャン中...",
    gamepadsScanning: "Windows コントローラー電量プロバイダーをスキャン中...",
    accessoriesDisabled: "アクセサリ監視は設定で無効です。",
    gamepadsDisabled: "ゲームパッド監視は設定で無効です。",
    accessoriesError: "アクセサリスキャンに失敗しました。Windows から読み取り可能な電量データが返されませんでした。",
    gamepadsError: "ゲームパッドスキャンに失敗しました。電量データが他のアプリに使用中、またはドライバーに隠されている可能性があります。",
    accessoriesDone: "Windows Provider は {supported}/{total} 個のアクセサリ電量を検出しました。非対応デバイスは有効時のみ表示されます。",
    accessoriesNone: "Windows 接続アクセサリの電量データが見つかりません。一部のデバイスはベンダーソフトまたは Windows 設定にのみ電量を公開します。",
    gamepadsDone: "Windows Provider は {supported}/{total} 個のゲームパッド電量を検出しました。",
    gamepadsNone: "対応ゲームパッドの電量データが見つかりません。Steam は使用しておらず、一部ドライバーは Windows に電量を公開しません。",
    invalidEndpoint: "有効なローカルエンドポイントを入力してください。例: http://192.168.1.42:8787",
    lowGamepad: "{name} の電量が低下: {battery}%",
    lowAccessory: "{name} アクセサリの電量が低下: {battery}%",
    lowDevice: "{name} の電量が低下: {battery}%",
    offlineBanner: "{name} はオフラインです。最終更新は {time} です。",
    staleBanner: "{name} のデータは古くなっています。最終更新は {time} です。",
    secondsAgo: "{value}秒前",
    minutesAgo: "{value}分前",
    hoursAgo: "{value}時間前"
  },
  fr: {
    appName: "BatteryHub",
    brandSubtitle: "Batterie Android, en local.",
    navDashboard: "Tableau de bord",
    navAdd: "Ajouter",
    navSettings: "Paramètres",
    privacyTitle: "Batterie uniquement",
    privacyBody: "Aucun compte cloud, synchro de notifications, SMS, contacts, photos, fichiers, caméra ou micro.",
    consoleEyebrow: "CONSOLE LOCALE D'ALIMENTATION",
    mockMode: "Mode démo",
    scanAccessories: "Scanner accessoires",
    scanGamepads: "Scanner manettes",
    refresh: "Actualiser",
    metricTotal: "APPAREILS",
    metricOnline: "EN LIGNE",
    metricLow: "BATTERIE FAIBLE",
    metricOffline: "HORS LIGNE",
    metricLastSync: "DERNIÈRE SYNCHRO",
    agentEyebrow: "BatteryHub Agent",
    androidDevices: "Appareils Android",
    windowsConnected: "Connectés à Windows",
    accessories: "Accessoires",
    controllerBattery: "Batterie manette",
    gamepads: "Manettes",
    emptyTitle: "Aucun module d'alimentation connecté",
    emptyBody: "Associez un Android Agent ou scannez les accessoires Windows pris en charge.",
    addAndroidDevice: "Ajouter un Android",
    addIntro: "Ouvrez BatteryHub Agent sur Android, puis saisissez l'adresse locale affichée sur l'écran d'association.",
    deviceName: "Nom de l'appareil",
    localEndpoint: "Adresse locale",
    pairingToken: "Jeton d'association",
    pairDevice: "Associer",
    pairingBoundaries: "Limites d'association",
    boundaryLocal: "Réseau local uniquement",
    boundaryBattery: "Pourcentage, charge, température, état de santé et heure de mise à jour",
    boundaryNoControl: "Pas de contrôle du téléphone, notifications, fichiers, contacts, SMS, photos, caméra ou micro",
    backDashboard: "Retour au tableau",
    language: "Langue",
    languageHelp: "Choisissez la langue d'affichage de BatteryHub.",
    lowThreshold: "Seuil batterie faible Android/accessoire",
    lowThresholdHelp: "Les cartes sous ce pourcentage affichent BATTERIE FAIBLE et peuvent déclencher une notification.",
    staleTimeout: "Délai données anciennes en secondes",
    staleTimeoutHelp: "Sans nouvelle mesure après ce délai, BatteryHub marque l'appareil comme STALE.",
    offlineTimeout: "Délai hors ligne en secondes",
    offlineTimeoutHelp: "Sans contact après ce délai, les appareils pris en charge deviennent HORS LIGNE.",
    minimizeToTray: "Réduire dans la zone de notification",
    startOnBoot: "Lancer au démarrage",
    enableAccessories: "Activer le suivi des accessoires",
    enableAccessoriesHelp: "Scanne les appareils Bluetooth/HID Windows qui exposent une batterie.",
    accessoryScanInterval: "Intervalle de scan accessoires",
    accessoryScanIntervalHelp: "Un intervalle plus court met à jour plus vite, mais peut rendre le scan Windows plus lourd.",
    showUnsupportedAccessories: "Afficher les accessoires non pris en charge",
    showUnsupportedAccessoriesHelp: "Affiche les appareils visibles par Windows mais sans pourcentage de batterie.",
    enableGamepads: "Activer le suivi des manettes",
    enableGamepadsHelp: "Scanne les contrôleurs via les propriétés Windows/HID visibles.",
    gamepadScanInterval: "Intervalle de scan manettes",
    gamepadScanIntervalHelp: "Utilisé pour rafraîchir la batterie et l'état indisponible des manettes.",
    gamepadLowThreshold: "Seuil batterie faible manettes",
    gamepadLowThresholdHelp: "Seuil séparé car les estimations de batterie des manettes sont souvent grossières.",
    showUnsupportedGamepads: "Afficher les manettes non prises en charge",
    showUnsupportedGamepadsHelp: "Affiche les contrôleurs détectés même si la batterie n'est pas exposée.",
    saveSettings: "Enregistrer",
    details: "Détails",
    dashboard: "Tableau de bord",
    addDevice: "Ajouter",
    settings: "Paramètres",
    deviceDetail: "Détail appareil",
    deviceNotFound: "Appareil introuvable",
    deviceNotFoundBody: "Il a peut-être été supprimé, filtré, ou le mode démo est désactivé.",
    recentHistory: "Historique récent de batterie",
    noHistory: "Aucun historique",
    statusUnsupported: "Non pris en charge",
    statusConnected: "Connecté",
    statusOnline: "En ligne",
    statusStale: "Ancien",
    statusOffline: "Hors ligne",
    batteryDataNotReported: "Batterie non reportée",
    batteryNotDevice: "Cet appareil ne reporte pas sa batterie.",
    batteryNotController: "Cette manette ne reporte pas sa batterie.",
    accessoriesIdle: "Le scan des accessoires Windows n'a pas encore été lancé.",
    gamepadsIdle: "Le scan des manettes n'a pas encore été lancé.",
    accessoriesScanning: "Scan des sources batterie Bluetooth/HID Windows...",
    gamepadsScanning: "Scan des sources batterie de manettes Windows...",
    accessoriesDisabled: "Le suivi des accessoires est désactivé dans les paramètres.",
    gamepadsDisabled: "Le suivi des manettes est désactivé dans les paramètres.",
    accessoriesError: "Échec du scan accessoires. Windows n'a pas fourni de donnée batterie lisible.",
    gamepadsError: "Échec du scan manettes. La batterie peut être utilisée par une autre app ou masquée par le pilote.",
    accessoriesDone: "Le Provider Windows a trouvé {supported}/{total} accessoires avec batterie. Les non pris en charge ne s'affichent que si l'option est activée.",
    accessoriesNone: "Aucune batterie d'accessoire Windows connecté trouvée. Certains appareils n'exposent la batterie qu'au logiciel vendeur ou aux paramètres Windows.",
    gamepadsDone: "Le Provider Windows a trouvé {supported}/{total} manettes avec batterie.",
    gamepadsNone: "Aucune batterie de manette prise en charge trouvée. Steam n'est pas utilisé et certains pilotes n'exposent pas la batterie à Windows.",
    invalidEndpoint: "Saisissez une adresse locale valide, par exemple http://192.168.1.42:8787.",
    lowGamepad: "Batterie faible pour {name} : {battery}%",
    lowAccessory: "Batterie accessoire faible pour {name} : {battery}%",
    lowDevice: "Batterie faible pour {name} : {battery}%",
    offlineBanner: "{name} est hors ligne. Dernière mise à jour : {time}.",
    staleBanner: "Les données de {name} sont anciennes. Dernière mise à jour : {time}.",
    secondsAgo: "il y a {value}s",
    minutesAgo: "il y a {value} min",
    hoursAgo: "il y a {value} h"
  }
};

const mockAndroidDevices = [
  {
    id: "mock-shiroppu-phone",
    category: "android",
    name: "ShiroPpu Phone",
    endpoint: "mock://shiroppu",
    token: "demo",
    battery: 82,
    chargingState: "Charging",
    chargingMethod: "USB-C",
    temperatureC: 31.4,
    health: "Good",
    updatedAt: Date.now() - 18_000
  }
];

const mockAccessories = [
  {
    id: "mock-mx-master",
    category: "accessory",
    name: "MX Master 3S",
    deviceType: "mouse",
    battery: 68,
    connectionState: "connected",
    batterySource: "BLE Battery Service",
    supported: true,
    updatedAt: Date.now() - 22_000
  },
  {
    id: "mock-airpods",
    category: "accessory",
    name: "AirPods Pro",
    deviceType: "headphones",
    battery: 74,
    connectionState: "connected",
    batterySource: "HFP",
    supported: true,
    updatedAt: Date.now() - 48_000
  },
  {
    id: "mock-xbox-controller",
    category: "accessory",
    name: "Xbox Controller",
    deviceType: "controller",
    battery: 54,
    connectionState: "connected",
    batterySource: "Windows Bluetooth",
    supported: true,
    updatedAt: Date.now() - 72_000
  },
  {
    id: "mock-keyboard",
    category: "accessory",
    name: "Compact Bluetooth Keyboard",
    deviceType: "keyboard",
    battery: null,
    connectionState: "connected",
    batterySource: "Unknown",
    supported: false,
    unsupportedReason: "Battery not reported by this device.",
    updatedAt: Date.now() - 95_000
  }
];

const mockGamepads = [
  {
    id: "mock-dualsense-low",
    category: "gamepad",
    name: "DualSense Wireless Controller",
    vendor: "Sony",
    model: "DualSense",
    connectionType: "Bluetooth",
    battery: 15,
    batteryLevel: 15,
    powerState: "on battery",
    source: "HIDAPI",
    supported: true,
    status: "online",
    updatedAt: Date.now() - 14_000
  },
  {
    id: "mock-xbox-unavailable",
    category: "gamepad",
    name: "Xbox Wireless Controller",
    vendor: "Microsoft",
    model: "Xbox Wireless Controller",
    connectionType: "Bluetooth",
    battery: null,
    batteryLevel: null,
    powerState: "unknown",
    source: "Windows",
    supported: false,
    unsupportedReason: "Battery not reported by this controller.",
    status: "unsupported",
    updatedAt: Date.now() - 40_000
  },
  {
    id: "mock-generic-controller",
    category: "gamepad",
    name: "Generic Controller",
    vendor: "Unknown",
    model: "Generic Controller",
    connectionType: "Unknown",
    battery: null,
    batteryLevel: null,
    powerState: "unknown",
    source: "Unknown",
    supported: false,
    unsupportedReason: "Battery data unavailable while another app is using this controller.",
    status: "unsupported",
    updatedAt: Date.now() - 70_000
  }
];

let state = loadState();
let currentRoute = "dashboard";
let selectedDeviceId = null;

const elements = {
  pageTitle: document.querySelector("#pageTitle"),
  banner: document.querySelector("#banner"),
  mockMode: document.querySelector("#mockMode"),
  language: document.querySelector("#language"),
  refreshNow: document.querySelector("#refreshNow"),
  scanAccessories: document.querySelector("#scanAccessories"),
  scanGamepads: document.querySelector("#scanGamepads"),
  androidGrid: document.querySelector("#androidGrid"),
  accessoryGrid: document.querySelector("#accessoryGrid"),
  gamepadGrid: document.querySelector("#gamepadGrid"),
  emptyState: document.querySelector("#emptyState"),
  template: document.querySelector("#deviceCardTemplate"),
  addDeviceForm: document.querySelector("#addDeviceForm"),
  addError: document.querySelector("#addError"),
  detailRoot: document.querySelector("#detailRoot"),
  diagnosticsRoot: document.querySelector("#diagnosticsRoot"),
  settingsForm: document.querySelector("#settingsForm")
};

function loadState() {
  try {
    const raw = localStorage.getItem(storageKey) || localStorage.getItem(previousStorageKey) || "{}";
    const stored = JSON.parse(raw);
    return {
      ...structuredClone(defaults),
      ...stored,
      settings: { ...defaults.settings, ...(stored.settings || {}) },
      devices: (stored.devices || []).map((device) => ({ category: "android", ...device })),
      accessories: stored.accessories || [],
      gamepads: stored.gamepads || [],
      history: stored.history || {},
      scanStatus: {
        ...defaults.scanStatus,
        ...(stored.scanStatus || {})
      }
    };
  } catch {
    return structuredClone(defaults);
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
  window.__BATTERYHUB_TRAY__ = buildTraySnapshot();
}

function activeAndroidDevices() {
  const devices = state.mockMode ? [...mockAndroidDevices, ...state.devices] : state.devices;
  return devices.map((device) => enrichDevice({ category: "android", ...device }));
}

function activeAccessories() {
  if (!state.settings.enableAccessories) return [];
  const accessories = state.mockMode ? [...mockAccessories, ...state.accessories] : state.accessories;
  return accessories
    .filter((accessory) => state.settings.showUnsupportedAccessories || accessory.battery != null)
    .map((accessory) => enrichDevice({ category: "accessory", ...accessory }));
}

function activeGamepads() {
  if (!state.settings.enableGamepads) return [];
  const gamepads = state.mockMode ? [...mockGamepads, ...state.gamepads] : state.gamepads;
  return gamepads
    .filter((gamepad) => state.settings.showUnsupportedGamepads || gamepad.battery != null || gamepad.batteryLevel != null)
    .map((gamepad) => enrichDevice({ category: "gamepad", ...gamepad, battery: gamepad.battery ?? gamepad.batteryLevel ?? null }));
}

function activeDevices() {
  return [...activeAndroidDevices(), ...activeAccessories(), ...activeGamepads()];
}

function enrichDevice(device) {
  const ageSeconds = Math.max(0, Math.round((Date.now() - device.updatedAt) / 1000));
  const hasBattery = device.battery !== null && device.battery !== undefined && !Number.isNaN(Number(device.battery));
  let status = device.status || device.connectionState || "online";
  if ((device.category === "accessory" || device.category === "gamepad") && !device.supported && !hasBattery && status !== "disconnected") status = "unsupported";
  else if (ageSeconds > state.settings.offlineTimeout || status === "disconnected") status = "offline";
  else if (ageSeconds > state.settings.staleTimeout) status = "stale";
  else if (device.category === "accessory" && status === "connected") status = "online";
  else if (device.category === "accessory" && status === "present") status = hasBattery ? "online" : "unsupported";
  else if (device.category === "gamepad" && status === "connected") status = "online";
  else if (device.category === "gamepad" && !device.supported && !hasBattery) status = "unsupported";

  const lowThreshold = device.category === "gamepad" ? state.settings.gamepadLowThreshold : state.settings.lowThreshold;
  return {
    ...device,
    ageSeconds,
    status,
    hasBattery,
    isLow: device.battery !== null && device.battery !== undefined && Number(device.battery) <= Number(lowThreshold)
  };
}

function buildTraySnapshot() {
  return {
    androidDevices: activeAndroidDevices().map((device) => trayItem(device)),
    accessories: activeAccessories().map((device) => trayItem(device)),
    gamepads: activeGamepads().map((device) => trayItem(device))
  };
}

function trayItem(device) {
  const battery = device.hasBattery ? `${device.battery}%` : "battery unavailable";
  return {
    id: device.id,
    category: device.category,
    name: device.name,
    battery: device.battery,
    status: device.status,
    label: `${device.name}: ${battery} (${device.status})`
  };
}

function routeTo(route, id = null) {
  currentRoute = route;
  selectedDeviceId = id;
  document.querySelectorAll(".view").forEach((view) => {
    view.hidden = view.id !== `view${capitalize(route)}`;
  });
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("is-active", item.dataset.route === route);
  });

  elements.pageTitle.textContent =
    route === "add" ? t("addDevice") : route === "settings" ? t("settings") : route === "diagnostics" ? t("diagnostics") : route === "detail" ? t("deviceDetail") : t("dashboard");

  render();
}

function render() {
  applyTranslations();
  elements.mockMode.checked = state.mockMode;
  renderSettings();
  renderDashboard();
  renderDetail();
  renderDiagnostics();
  renderBanner();
  saveState();
}

function renderDashboard() {
  const androidDevices = activeAndroidDevices();
  const accessories = activeAccessories();
  const gamepads = activeGamepads();
  const devices = [...androidDevices, ...accessories, ...gamepads];
  const batteryDevices = devices.filter((device) => device.hasBattery);
  const online = devices.filter((device) => device.status === "online").length;
  const low = devices.filter((device) => device.isLow).length;
  const offline = devices.filter((device) => device.status === "offline").length;
  const lastSync = devices.length ? Math.max(...devices.map((device) => device.updatedAt || 0)) : null;

  document.querySelector("#metricDevices").textContent = devices.length;
  document.querySelector("#metricOnline").textContent = online;
  document.querySelector("#metricLow").textContent = low;
  document.querySelector("#metricOffline").textContent = offline;
  document.querySelector("#metricLastSync").textContent = lastSync ? relativeTime(lastSync).toUpperCase() : "--";
  document.querySelector("#androidCount").textContent = countLabel(androidDevices.length, "device");
  document.querySelector("#accessoryCount").textContent = countLabel(accessories.length, "accessory");
  document.querySelector("#gamepadCount").textContent = countLabel(gamepads.length, "gamepad");
  renderScanStatus("accessoryScanStatus", state.scanStatus.accessories);
  renderScanStatus("gamepadScanStatus", state.scanStatus.gamepads);

  elements.androidGrid.innerHTML = "";
  elements.accessoryGrid.innerHTML = "";
  elements.gamepadGrid.innerHTML = "";
  elements.emptyState.hidden = devices.length > 0;

  devices.forEach((device, index) => {
    device.unitNumber = index + 1;
  });
  androidDevices.forEach((device) => elements.androidGrid.append(renderCard(device)));
  accessories.forEach((device) => elements.accessoryGrid.append(renderCard(device)));
  gamepads.forEach((device) => elements.gamepadGrid.append(renderCard(device)));
}

function renderCard(device) {
  const card = elements.template.content.firstElementChild.cloneNode(true);
  card.classList.toggle("is-unavailable", !device.hasBattery);
  card.classList.toggle("is-low", device.isLow);
  card.classList.toggle("is-offline", device.status === "offline");
  card.querySelector(".unit-label").textContent = `UNIT ${String(device.unitNumber || 1).padStart(2, "0")}`;
  card.querySelector(".category-label").textContent = categoryCode(device);
  card.querySelector(".status-pill").textContent = statusLabel(device);
  card.querySelector(".status-pill").classList.add(`status-${device.status}`);
  card.querySelector(".device-name").textContent = device.name;
  card.querySelector(".charging-label").textContent = subtitle(device);
  card.querySelector(".battery-percent").textContent = device.hasBattery ? `${device.battery}%` : "--";
  card.querySelector(".battery-bar span").style.width = device.hasBattery ? `${clamp(device.battery, 0, 100)}%` : "100%";
  card.querySelector(".battery-bar span").style.background = batteryColor(device);
  card.querySelector(".updated").textContent = relativeTime(device.updatedAt);

  const note = card.querySelector(".battery-note");
  const noteText = reliabilityNote(device);
  note.hidden = !noteText;
  note.textContent = noteText.toUpperCase();

  if (device.category === "gamepad") {
    card.querySelector(".fact-label-a").textContent = "Connection";
    card.querySelector(".fact-a").textContent = device.connectionType || "Unknown";
    card.querySelector(".fact-label-b").textContent = "Power";
    card.querySelector(".fact-b").textContent = device.powerState || "Unknown";
    card.querySelector(".fact-label-c").textContent = "Source";
    card.querySelector(".fact-c").textContent = device.source || device.dataSource || "Unknown";
  } else if (device.category === "accessory") {
    card.querySelector(".fact-label-a").textContent = "Type";
    card.querySelector(".fact-a").textContent = capitalize(device.deviceType || "unknown");
    card.querySelector(".fact-label-b").textContent = "Source";
    card.querySelector(".fact-b").textContent = sourceLabel(device);
    card.querySelector(".fact-label-c").textContent = "Connection";
    card.querySelector(".fact-c").textContent = `${device.connectionState || "Unknown"} / ${device.connectionType || "Unknown"}`;
  } else {
    card.querySelector(".fact-label-a").textContent = "Method";
    card.querySelector(".fact-a").textContent = device.chargingMethod || "Unknown";
    card.querySelector(".fact-label-b").textContent = "Temp";
    card.querySelector(".fact-b").textContent = device.temperatureC == null ? "Unavailable" : `${device.temperatureC.toFixed(1)} C`;
    card.querySelector(".fact-label-c").textContent = "Health";
    card.querySelector(".fact-c").textContent = device.health || "Unknown";
  }

  card.querySelector(".detail-link").addEventListener("click", () => routeTo("detail", device.id));
  return card;
}

function renderDetail() {
  if (currentRoute !== "detail") return;
  const device = activeDevices().find((candidate) => candidate.id === selectedDeviceId);
  if (!device) {
    elements.detailRoot.innerHTML = `<div class="empty-state"><h2>${t("deviceNotFound")}</h2><p>${t("deviceNotFoundBody")}</p></div>`;
    return;
  }

  const history = ensureHistory(device).slice(-24).map((point) => normalizeHistoryPoint(point, device));
  const ticks = historyTicks(history);
  elements.detailRoot.innerHTML = `
    <div class="detail-hero">
      <div>
        <p class="eyebrow">${categoryLabel(device)} - ${statusLabel(device)}</p>
        <h1>${escapeHtml(device.name)}</h1>
      </div>
      <strong class="battery-percent">${device.hasBattery ? `${device.battery}%` : "--"}</strong>
    </div>
    ${device.hasBattery ? "" : `<div class="banner">${escapeHtml(localizedUnsupportedReason(device))}</div>`}
    <section class="panel">
      <div class="history-header">
        <h2>${t("recentHistory")}</h2>
        <span>${historyRangeLabel(history)}</span>
      </div>
      <div class="history-chart" aria-label="Recent battery percentage history">
        ${history.map((point) => historyBar(point)).join("")}
      </div>
      <div class="history-axis" aria-hidden="true">
        ${ticks.map((tick) => `<span style="left:${tick.left}%">${tick.label}</span>`).join("")}
      </div>
    </section>
  `;
}

function renderSettings() {
  elements.language.value = state.settings.language;
  document.querySelector("#lowThreshold").value = state.settings.lowThreshold;
  document.querySelector("#staleTimeout").value = state.settings.staleTimeout;
  document.querySelector("#offlineTimeout").value = state.settings.offlineTimeout;
  document.querySelector("#minimizeToTray").checked = state.settings.minimizeToTray;
  document.querySelector("#startOnBoot").checked = state.settings.startOnBoot;
  document.querySelector("#enableAccessories").checked = state.settings.enableAccessories;
  document.querySelector("#accessoryScanInterval").value = state.settings.accessoryScanInterval;
  document.querySelector("#showUnsupportedAccessories").checked = state.settings.showUnsupportedAccessories;
  document.querySelector("#enableGamepads").checked = state.settings.enableGamepads;
  document.querySelector("#gamepadScanInterval").value = state.settings.gamepadScanInterval;
  document.querySelector("#gamepadLowThreshold").value = state.settings.gamepadLowThreshold;
  document.querySelector("#showUnsupportedGamepads").checked = state.settings.showUnsupportedGamepads;
}

function renderDiagnostics() {
  if (currentRoute !== "diagnostics") return;
  const devices = activeDevices();
  const scanRows = [
    ["Accessories", state.scanStatus.accessories],
    ["Gamepads", state.scanStatus.gamepads]
  ];
  const deviceRows = devices.map((device, index) => `
    <tr>
      <td>UNIT ${String(index + 1).padStart(2, "0")}</td>
      <td>${escapeHtml(device.name)}</td>
      <td>${categoryCode(device)}</td>
      <td>${device.hasBattery ? `${device.battery}%` : "--"}</td>
      <td>${escapeHtml(sourceLabel(device))}</td>
      <td>${escapeHtml(device.batteryReliability || (device.hasBattery ? "reported" : "unavailable"))}</td>
      <td>${escapeHtml(device.statusReason || localizedUnsupportedReason(device) || "OK")}</td>
      <td>${device.scanDurationMs == null ? "--" : `${device.scanDurationMs} ms`}</td>
    </tr>
  `).join("");

  elements.diagnosticsRoot.innerHTML = `
    <section class="panel diagnostic-hero">
      <p class="eyebrow">${t("consoleEyebrow")}</p>
      <h2>${t("diagnosticsTitle")}</h2>
      <p>${t("diagnosticsIntro")}</p>
    </section>
    <section class="panel">
      <h2>${t("diagnosticsScan")}</h2>
      <div class="diagnostic-grid">
        ${scanRows.map(([name, status]) => `
          <article>
            <span>${name}</span>
            <strong>${status?.state || "idle"}</strong>
            <small>${status?.lastDurationMs == null ? "--" : `${status.lastDurationMs} ms`} · ${status?.lastRunAt ? relativeTime(status.lastRunAt) : "not run"}</small>
            <p>${escapeHtml(status?.key ? template(status.key, status.params || {}) : status?.message || "")}</p>
          </article>
        `).join("")}
      </div>
    </section>
    <section class="panel">
      <h2>${t("diagnosticsDevices")}</h2>
      ${devices.length ? `
        <div class="table-wrap">
          <table class="diagnostic-table">
            <thead>
              <tr><th>Unit</th><th>Name</th><th>Category</th><th>Battery</th><th>Source</th><th>Reliability</th><th>Reason</th><th>Read</th></tr>
            </thead>
            <tbody>${deviceRows}</tbody>
          </table>
        </div>
      ` : `<p class="scan-status">${t("noDiagnostics")}</p>`}
    </section>
  `;
}

function renderBanner() {
  const devices = activeDevices();
  const lowDevice = devices.find((device) => device.isLow);
  const offlineDevice = devices.find((device) => device.status === "offline");
  const staleDevice = devices.find((device) => device.status === "stale");
  const unavailableAccessory = devices.find((device) => device.category === "accessory" && !device.hasBattery);
  const unavailableGamepad = devices.find((device) => device.category === "gamepad" && !device.hasBattery);
  const message = lowDevice
    ? lowBatteryMessage(lowDevice)
    : offlineDevice
      ? template("offlineBanner", { name: offlineDevice.name, time: relativeTime(offlineDevice.updatedAt) })
      : staleDevice
        ? template("staleBanner", { name: staleDevice.name, time: relativeTime(staleDevice.updatedAt) })
        : unavailableAccessory
          ? `${unavailableAccessory.name}: ${t("batteryNotDevice")}`
          : unavailableGamepad
            ? `${unavailableGamepad.name}: ${localizedUnsupportedReason(unavailableGamepad)}`
          : "";

  elements.banner.hidden = !message;
  elements.banner.textContent = message;
  if (lowDevice) notifyLowBattery(lowDevice, message);
}

async function refreshDevices() {
  if (state.mockMode) {
    mockAndroidDevices.forEach((device, index) => {
      device.battery = clamp(device.battery + (index === 0 ? 1 : -1), 5, 100);
      device.updatedAt = Date.now() - index * 24_000;
      pushHistory(device.id, device.battery, enrichDevice(device));
    });
    mockAccessories.forEach((device, index) => {
      if (device.battery != null) {
        device.battery = clamp(device.battery + (index % 2 === 0 ? -1 : 1), 5, 100);
        pushHistory(device.id, device.battery, enrichDevice(device));
      }
      device.updatedAt = Date.now() - index * 18_000;
    });
    mockGamepads.forEach((device, index) => {
      if (device.battery != null) {
        device.battery = clamp(device.battery + (index === 0 ? -1 : 0), 5, 100);
        device.batteryLevel = device.battery;
        pushHistory(device.id, device.battery, enrichDevice(device));
      }
      device.updatedAt = Date.now() - index * 20_000;
    });
    render();
    return;
  }

  const results = await Promise.allSettled(state.devices.map((device) => pollAndroidDevice(device)));
  state.devices = results.map((result, index) => (result.status === "fulfilled" ? result.value : state.devices[index]));
  render();
}

async function scanAccessories() {
  state.lastAccessoryScanAt = Date.now();
  const startedAt = Date.now();
  state.scanStatus.accessories = { state: "scanning", key: "accessoriesScanning" };
  render();

  if (!state.settings.enableAccessories) {
      state.scanStatus.accessories = { state: "disabled", key: "accessoriesDisabled", lastRunAt: Date.now(), lastDurationMs: Date.now() - startedAt };
    render();
    return;
  }

  if (state.mockMode) {
    mockAccessories.forEach((device) => {
      device.updatedAt = Date.now();
      if (device.battery != null) pushHistory(device.id, device.battery, enrichDevice(device));
    });
  }

  if (window.__TAURI__?.invoke) {
    try {
      const accessories = await window.__TAURI__.invoke("scan_accessories", { includeUnsupported: state.settings.showUnsupportedAccessories });
      state.accessories = accessories.map((accessory) => normalizeAccessory(accessory));
      setAccessoryScanDone(startedAt);
    } catch {
      state.scanStatus.accessories = { state: "error", key: "accessoriesError", lastRunAt: Date.now(), lastDurationMs: Date.now() - startedAt };
      state.accessories = [];
    }
  } else if (window.__BATTERYHUB_DESKTOP__?.scanAccessories) {
    try {
      const accessories = await window.__BATTERYHUB_DESKTOP__.scanAccessories({ includeUnsupported: state.settings.showUnsupportedAccessories });
      state.accessories = accessories.filter((accessory) => !accessory.error).map((accessory) => normalizeAccessory(accessory));
      setAccessoryScanDone(startedAt);
    } catch {
      state.scanStatus.accessories = { state: "error", key: "accessoriesError", lastRunAt: Date.now(), lastDurationMs: Date.now() - startedAt };
      state.accessories = [];
    }
  } else {
    try {
      const unsupported = state.settings.showUnsupportedAccessories ? "?unsupported=1" : "";
      const response = await fetch(`/api/accessories${unsupported}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`Accessory scan returned ${response.status}`);
      const payload = await response.json();
      const accessories = Array.isArray(payload) ? payload : [payload];
      state.accessories = accessories.filter((accessory) => !accessory.error).map((accessory) => normalizeAccessory(accessory));
      setAccessoryScanDone(startedAt);
    } catch {
      state.scanStatus.accessories = { state: "error", key: "accessoriesError", lastRunAt: Date.now(), lastDurationMs: Date.now() - startedAt };
      state.accessories = [];
    }
  }

  render();
}

async function scanGamepads() {
  const startedAt = Date.now();
  state.scanStatus.gamepads = { state: "scanning", key: "gamepadsScanning" };
  render();

  if (!state.settings.enableGamepads) {
    state.scanStatus.gamepads = { state: "disabled", key: "gamepadsDisabled", lastRunAt: Date.now(), lastDurationMs: Date.now() - startedAt };
    render();
    return;
  }

  if (state.mockMode) {
    mockGamepads.forEach((device) => {
      device.updatedAt = Date.now();
      if (device.battery != null) pushHistory(device.id, device.battery, enrichDevice(device));
    });
  }

  if (window.__TAURI__?.invoke) {
    try {
      const gamepads = await window.__TAURI__.invoke("scan_gamepads", { includeUnsupported: state.settings.showUnsupportedGamepads });
      state.gamepads = gamepads.map((gamepad) => normalizeGamepad(gamepad));
      setGamepadScanDone(startedAt);
    } catch {
      state.scanStatus.gamepads = { state: "error", key: "gamepadsError", lastRunAt: Date.now(), lastDurationMs: Date.now() - startedAt };
      state.gamepads = [];
    }
  } else if (window.__BATTERYHUB_DESKTOP__?.scanGamepads) {
    try {
      const gamepads = await window.__BATTERYHUB_DESKTOP__.scanGamepads({ includeUnsupported: state.settings.showUnsupportedGamepads });
      state.gamepads = gamepads.filter((gamepad) => !gamepad.error).map((gamepad) => normalizeGamepad(gamepad));
      setGamepadScanDone(startedAt);
    } catch {
      state.scanStatus.gamepads = { state: "error", key: "gamepadsError", lastRunAt: Date.now(), lastDurationMs: Date.now() - startedAt };
      state.gamepads = [];
    }
  } else {
    try {
      const unsupported = state.settings.showUnsupportedGamepads ? "?unsupported=1" : "";
      const response = await fetch(`/api/gamepads${unsupported}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`Gamepad scan returned ${response.status}`);
      const payload = await response.json();
      const gamepads = Array.isArray(payload) ? payload : [payload];
      state.gamepads = gamepads.filter((gamepad) => !gamepad.error).map((gamepad) => normalizeGamepad(gamepad));
      setGamepadScanDone(startedAt);
    } catch {
      state.scanStatus.gamepads = { state: "error", key: "gamepadsError", lastRunAt: Date.now(), lastDurationMs: Date.now() - startedAt };
      state.gamepads = [];
    }
  }

  render();
}

function normalizeAccessory(accessory) {
  const battery = accessory.battery ?? null;
  return {
    id: accessory.id,
    category: "accessory",
    name: accessory.name || "Unknown accessory",
    deviceType: accessory.deviceType || accessory.device_type || detectAccessoryType(accessory.name, accessory.class_name),
    battery,
    connectionState: accessory.connectionState || accessory.connection_state || (accessory.connected === false ? "disconnected" : "connected"),
    connectionType: accessory.connectionType || accessory.connection_type || "Unknown",
    batterySource: accessory.batterySource || accessory.battery_source || accessory.source || "Unknown",
    batteryReliability: accessory.batteryReliability || accessory.battery_reliability || "reported",
    supported: accessory.supported ?? battery != null,
    unsupportedReason: battery == null ? t("batteryNotDevice") : "",
    provider: accessory.provider || "Unknown",
    providerStatus: accessory.providerStatus || accessory.provider_status || "unknown",
    statusReason: accessory.statusReason || accessory.status_reason || "",
    scanDurationMs: accessory.scanDurationMs ?? accessory.scan_duration_ms ?? null,
    updatedAt: accessory.updatedAt || accessory.updated_at || Date.now()
  };
}

function normalizeGamepad(gamepad) {
  const battery = gamepad.battery ?? gamepad.batteryLevel ?? gamepad.battery_level ?? null;
  return {
    id: gamepad.id,
    category: "gamepad",
    name: gamepad.name || "Unknown gamepad",
    vendor: gamepad.vendor || "Unknown",
    model: gamepad.model || gamepad.name || "Unknown",
    connectionType: gamepad.connectionType || gamepad.connection_type || "Unknown",
    battery,
    batteryLevel: battery,
    powerState: gamepad.powerState || gamepad.power_state || "unknown",
    source: gamepad.source || gamepad.dataSource || "Unknown",
    supported: gamepad.supported ?? battery != null,
    unsupportedReason: gamepad.unsupportedReason || gamepad.unsupported_reason || (battery == null ? t("batteryNotController") : ""),
    status: gamepad.status || (battery == null ? "unsupported" : "online"),
    provider: gamepad.provider || "Unknown",
    providerStatus: gamepad.providerStatus || gamepad.provider_status || "unknown",
    statusReason: gamepad.statusReason || gamepad.status_reason || "",
    scanDurationMs: gamepad.scanDurationMs ?? gamepad.scan_duration_ms ?? null,
    updatedAt: gamepad.updatedAt || gamepad.lastSeenAt || gamepad.last_seen_at || Date.now()
  };
}

function setAccessoryScanDone(startedAt) {
  const total = state.accessories.length;
  const supported = state.accessories.filter((device) => device.battery != null).length;
  state.scanStatus.accessories = {
    state: "ok",
    key: total ? "accessoriesDone" : "accessoriesNone",
    params: { supported, total },
    lastRunAt: Date.now(),
    lastDurationMs: Date.now() - startedAt
  };
}

function setGamepadScanDone(startedAt) {
  const total = state.gamepads.length;
  const supported = state.gamepads.filter((device) => device.battery != null || device.batteryLevel != null).length;
  state.scanStatus.gamepads = {
    state: "ok",
    key: total ? "gamepadsDone" : "gamepadsNone",
    params: { supported, total },
    lastRunAt: Date.now(),
    lastDurationMs: Date.now() - startedAt
  };
}

function renderScanStatus(elementId, status) {
  const element = document.querySelector(`#${elementId}`);
  if (!element) return;
  element.textContent = status?.key ? template(status.key, status.params || {}) : status?.message || "";
  element.dataset.state = status?.state || "idle";
}

function detectAccessoryType(name = "", className = "") {
  const text = `${name} ${className}`.toLowerCase();
  if (text.includes("mouse")) return "mouse";
  if (text.includes("keyboard")) return "keyboard";
  if (text.includes("ipad") || text.includes("tablet")) return "tablet";
  if (text.includes("phone") || text.includes("xiaomi") || text.includes("pixel") || text.includes("galaxy") || text.includes("iphone")) return "phone";
  if (text.includes("controller") || text.includes("gamepad") || text.includes("dualsense") || text.includes("xbox")) return "controller";
  if (text.includes("headphone") || text.includes("headset") || text.includes("bose") || text.includes("airpods") || text.includes("media") || text.includes("audio")) return "headphones";
  return "unknown";
}

async function pollAndroidDevice(device) {
  const url = new URL("/battery", device.endpoint);
  if (device.token) url.searchParams.set("token", device.token);
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Agent returned ${response.status}`);
  const payload = await response.json();
  const next = {
    ...device,
    category: "android",
    name: payload.deviceName || device.name,
    battery: Number(payload.batteryPercent),
    chargingState: payload.chargingState || "Unknown",
    chargingMethod: payload.chargingMethod || "Unknown",
    temperatureC: payload.temperatureC ?? null,
    health: payload.health || "Unknown",
    updatedAt: Date.now()
  };
  pushHistory(next.id, next.battery, enrichDevice(next));
  return next;
}

function ensureHistory(device) {
  if (!state.history[device.id]) {
    const seed = device.hasBattery ? Number(device.battery) : 0;
    state.history[device.id] = Array.from({ length: 24 }, (_, index) => {
      const at = Date.now() - (23 - index) * 5 * 60_000;
      return historySnapshot(device, clamp(seed + Math.round(Math.sin(index / 3) * 4), 1, 100), at);
    });
  }
  state.history[device.id] = state.history[device.id].map((point) => normalizeHistoryPoint(point, device));
  return state.history[device.id];
}

function pushHistory(deviceId, battery, device = null) {
  if (battery == null) return;
  const points = state.history[deviceId] || [];
  points.push(historySnapshot(device, Number(battery), Date.now()));
  state.history[deviceId] = points.slice(-48);
}

function historySnapshot(device, battery, at) {
  return {
    battery: Number(battery),
    at,
    status: device?.status || "online",
    category: device?.category || "device",
    source: device?.batterySource || device?.source || device?.chargingMethod || "Unknown",
    state: device?.powerState || device?.chargingState || device?.connectionState || "Unknown",
    name: device?.name || "Device"
  };
}

function normalizeHistoryPoint(point, device) {
  const at = point.at || Date.now();
  return {
    battery: Number(point.battery ?? device.battery ?? 0),
    at,
    status: point.status || device.status || "online",
    category: point.category || device.category || "device",
    source: point.source || device.batterySource || device.source || device.chargingMethod || "Unknown",
    state: point.state || device.powerState || device.chargingState || device.connectionState || "Unknown",
    name: point.name || device.name || "Device"
  };
}

function historyBar(point) {
  const details = [
    `${formatDateTime(point.at)}`,
    `Battery: ${point.battery}%`,
    `State: ${point.state}`,
    `Status: ${point.status}`,
    `Source: ${point.source}`
  ].join("\n");

  return `
    <button class="history-bar" type="button" title="${escapeHtml(details)}" aria-label="${escapeHtml(details)}" style="height:${clamp(point.battery, 4, 100)}%">
      <span class="history-tooltip">
        <strong>${point.battery}%</strong>
        <small>${formatDateTime(point.at)}</small>
        <span>${escapeHtml(point.state)}</span>
        <span>${escapeHtml(point.source)}</span>
      </span>
    </button>
  `;
}

function historyTicks(history) {
  if (!history.length) return [];
  const indexes = Array.from(new Set([0, Math.floor((history.length - 1) / 2), history.length - 1]));
  return indexes.map((index) => ({
    left: history.length === 1 ? 0 : (index / (history.length - 1)) * 100,
    label: formatTime(history[index].at)
  }));
}

function historyRangeLabel(history) {
  if (!history.length) return t("noHistory");
  return `${formatTime(history[0].at)} - ${formatTime(history[history.length - 1].at)}`;
}

function batteryColor(device) {
  if (!device.hasBattery) return "var(--line)";
  if (device.status === "offline") return "var(--red)";
  if (device.isLow || device.status === "stale") return "var(--amber)";
  return "var(--green)";
}

function subtitle(device) {
  if (device.category === "gamepad") {
    return `${device.connectionType || "Unknown"} - ${device.powerState || "unknown"}`;
  }
  if (device.category === "accessory") {
    return `${capitalize(device.deviceType || "unknown")} - ${sourceLabel(device)}`;
  }
  return device.chargingState || "Unknown";
}

function sourceLabel(device) {
  const source = device.batterySource || device.source || "Unknown";
  if (device.batteryReliability === "windows_cached") return `${source} / Windows cached`;
  if (device.batteryReliability === "estimated") return `${source} / estimated`;
  return source;
}

function reliabilityNote(device) {
  if (!device.hasBattery) return localizedUnsupportedReason(device);
  if (device.batteryReliability === "windows_cached") {
    return "Windows Bluetooth value may be cached. Reconnect the device if it does not match the device screen.";
  }
  if (device.batteryReliability === "estimated") {
    return "Bluetooth profile battery values can be estimates and may update slowly.";
  }
  return "";
}

function statusLabel(device) {
  if (device.status === "unsupported") return t("statusUnsupported");
  if (device.status === "online") return device.category === "accessory" ? t("statusConnected") : t("statusOnline");
  if (device.status === "stale") return t("statusStale");
  if (device.status === "offline") return t("statusOffline");
  return capitalize(device.status);
}

function categoryLabel(device) {
  if (device.category === "gamepad") return "Gamepad";
  if (device.category === "accessory") return "Accessory";
  return "Android Device";
}

function categoryCode(device) {
  if (device.category === "gamepad") return "GAMEPAD";
  if (device.category === "accessory") return "ACCESSORY";
  return "ANDROID";
}

function lowBatteryMessage(device) {
  if (device.category === "gamepad") return template("lowGamepad", { name: device.name, battery: device.battery });
  if (device.category === "accessory") return template("lowAccessory", { name: device.name, battery: device.battery });
  return template("lowDevice", { name: device.name, battery: device.battery });
}

function notifyLowBattery(device, message) {
  const key = `batteryhub.low.${device.id}.${device.battery}`;
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, "1");

  if (window.__TAURI__?.invoke) {
    window.__TAURI__.invoke("send_low_battery_notification", { message }).catch(() => {});
    return;
  }

  if (window.__BATTERYHUB_DESKTOP__?.notify) {
    window.__BATTERYHUB_DESKTOP__.notify(message).catch(() => {});
    return;
  }

  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("BatteryHub", { body: message });
  }
}

function relativeTime(timestamp) {
  const seconds = Math.max(1, Math.round((Date.now() - timestamp) / 1000));
  if (seconds < 60) return template("secondsAgo", { value: seconds });
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return template("minutesAgo", { value: minutes });
  return template("hoursAgo", { value: Math.round(minutes / 60) });
}

function formatTime(timestamp) {
  return new Intl.DateTimeFormat([], {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(timestamp));
}

function formatDateTime(timestamp) {
  return new Intl.DateTimeFormat([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).format(new Date(timestamp));
}

function countLabel(count, word) {
  const plural = word === "accessory" ? "accessories" : `${word}s`;
  return `${count} ${count === 1 ? word : plural}`;
}

function capitalize(value) {
  const text = String(value || "unknown");
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number(value)));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function currentLanguage() {
  return translations[state.settings.language] ? state.settings.language : "en";
}

function t(key) {
  const language = currentLanguage();
  return translations[language]?.[key] || translations.en[key] || key;
}

function template(key, params = {}) {
  return t(key).replace(/\{(\w+)\}/g, (_match, name) => params[name] ?? "");
}

function applyTranslations() {
  const language = currentLanguage();
  document.documentElement.lang = language === "zh" ? "zh-CN" : language;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
}

function localizedUnsupportedReason(device) {
  if (device.hasBattery) return "";
  if (device.category === "gamepad") return t("batteryNotController");
  if (device.category === "accessory") return t("batteryNotDevice");
  return t("batteryDataNotReported");
}

document.addEventListener("click", (event) => {
  const routeButton = event.target.closest("[data-route]");
  if (routeButton) routeTo(routeButton.dataset.route);
});

elements.mockMode.addEventListener("change", (event) => {
  state.mockMode = event.target.checked;
  render();
});

elements.language.addEventListener("change", (event) => {
  state.settings.language = String(event.target.value || "en");
  routeTo(currentRoute, selectedDeviceId);
});

elements.refreshNow.addEventListener("click", refreshDevices);
elements.scanAccessories.addEventListener("click", scanAccessories);
elements.scanGamepads.addEventListener("click", scanGamepads);
window.__BATTERYHUB_DESKTOP__?.onScanAccessories?.(() => scanAccessories());
window.__BATTERYHUB_DESKTOP__?.onScanGamepads?.(() => scanGamepads());

elements.addDeviceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  try {
    const endpoint = new URL(String(form.get("endpoint")));
    const id = crypto.randomUUID();
    state.devices.push({
      id,
      category: "android",
      name: String(form.get("name")).trim(),
      endpoint: endpoint.origin,
      token: String(form.get("token")).trim(),
      battery: 0,
      chargingState: "Waiting for first update",
      chargingMethod: "Unknown",
      temperatureC: null,
      health: "Unknown",
      updatedAt: Date.now() - state.settings.offlineTimeout * 1000 - 1000
    });
    elements.addError.hidden = true;
    event.currentTarget.reset();
    routeTo("dashboard");
  } catch {
    elements.addError.textContent = t("invalidEndpoint");
    elements.addError.hidden = false;
  }
});

elements.settingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.settings = {
    language: elements.language.value,
    lowThreshold: clamp(document.querySelector("#lowThreshold").value, 1, 50),
    staleTimeout: clamp(document.querySelector("#staleTimeout").value, 10, 3600),
    offlineTimeout: clamp(document.querySelector("#offlineTimeout").value, 20, 7200),
    minimizeToTray: document.querySelector("#minimizeToTray").checked,
    startOnBoot: document.querySelector("#startOnBoot").checked,
    enableAccessories: document.querySelector("#enableAccessories").checked,
    accessoryScanInterval: clamp(document.querySelector("#accessoryScanInterval").value, 30, 3600),
    showUnsupportedAccessories: document.querySelector("#showUnsupportedAccessories").checked,
    enableGamepads: document.querySelector("#enableGamepads").checked,
    gamepadScanInterval: clamp(document.querySelector("#gamepadScanInterval").value, 15, 3600),
    gamepadLowThreshold: clamp(document.querySelector("#gamepadLowThreshold").value, 1, 50),
    showUnsupportedGamepads: document.querySelector("#showUnsupportedGamepads").checked
  };
  render();
});

[...mockAndroidDevices, ...mockAccessories, ...mockGamepads].forEach((device) => ensureHistory(enrichDevice(device)));
routeTo("dashboard");
if (!state.mockMode && state.settings.enableAccessories) {
  scanAccessories();
}
if (!state.mockMode && state.settings.enableGamepads) {
  scanGamepads();
}
setInterval(refreshDevices, 30_000);
setInterval(scanAccessories, state.settings.accessoryScanInterval * 1000);
setInterval(scanGamepads, state.settings.gamepadScanInterval * 1000);
