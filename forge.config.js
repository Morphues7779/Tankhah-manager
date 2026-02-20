
module.exports = {
  packagerConfig: {
    // آدرس آیکون برای فایل اجرایی (الکترون خودش پسوند مناسب را انتخاب می‌کند)
    icon: './build/icon'
  },
  rebuildConfig: {},
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: {
        // آیکون مخصوص فایل ستاپ (Setup.exe)
        setupIcon: './build/icon.ico',
      },
    },
    {
      name: '@electron-forge/maker-zip',
      platforms: ['darwin'],
    },
    {
      name: '@electron-forge/maker-deb',
      config: {
        options: {
          icon: './build/icon.png'
        }
      },
    },
    {
      name: '@electron-forge/maker-rpm',
      config: {
        options: {
          icon: './build/icon.png'
        }
      },
    },
  ],
};
