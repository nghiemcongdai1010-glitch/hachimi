// music.js - Nhạc nền tự động 100% cho trang tình yêu ♡
// Chỉ cần thay link ở dòng 6 là xong

const MUSIC_URL = "https://files.catbox.moe/xkpmih.mp3";   // ← Thay link nhạc của bạn vào đây
const VOLUME    = 0.5;   // âm lượng từ 0.0 → 1.0 (0.5 là vừa đẹp)

class LoveMusic {
    constructor() {
        this.audio = new Audio(MUSIC_URL);
        this.audio.loop = true;
        this.audio.volume = VOLUME;
        this.unlocked = false;
        this.initEvents();
        this.tryPlayAfterLoad();
    }

    initEvents() {
        const unlock = () => {
            if (this.unlocked) return;
            this.audio.play().then(() => {
                this.unlocked = true;
            }).catch(() => {});
            // Xóa hết listener sau lần đầu thành công
            document.removeEventListener('click', unlock);
            document.removeEventListener('touchstart', unlock);
            document.removeEventListener('keydown', unlock);
        };

        document.addEventListener('click', unlock);
        document.addEventListener('touchstart', unlock);
        document.addEventListener('keydown', unlock);
    }

    tryPlayAfterLoad() {
        // Trên PC thường được phép autoplay → thử luôn
        setTimeout(() => {
            this.audio.play().catch(() => {});
        }, 1500);
    }
}

// Khởi động ngay khi trang tải xong
window.addEventListener('load', () => {
    new LoveMusic();
});