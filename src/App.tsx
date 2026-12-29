import { getVersion } from '@tauri-apps/api/app';
import { isTauri } from '@tauri-apps/api/core';
import { useEffect, useRef, useState } from 'react';
import logo from '../assets/branding/dunlin-mail-logo.svg';
import icon from '../assets/branding/dunlin-mail-icon-128.png';

export default function App() {
  const about = useRef<HTMLDialogElement>(null);
  const [edition, setEdition] = useState(isTauri() ? '正在读取版本…' : '浏览器预览');

  useEffect(() => {
    if (!isTauri()) return;
    getVersion().then(
      version => setEdition(`桌面开发版 · v${version}`),
      () => setEdition('无法读取桌面版本'),
    );
  }, []);

  return (
    <main>
      <header>
        <img src={logo} alt="Dunlin Mail" width="154" />
        <button type="button" onClick={() => about.current?.showModal()}>
          关于滨鹬邮箱
        </button>
      </header>
      <section aria-labelledby="title">
        <img className="icon" src={icon} alt="" width="84" height="84" />
        <h1 id="title">滨鹬邮箱</h1>
        <p className="slogan">轻盈邮件，飞得更远。</p>
        <p className="edition" role="status">{edition}</p>
      </section>
      <dialog ref={about} aria-labelledby="about-title">
        <h2 id="about-title">关于滨鹬邮箱</h2>
        <p>{edition}</p>
        <p>这是 Dunlin Mail 的启动窗口，尚未接入邮箱或 AI 服务。</p>
        <p lang="en">Apache License 2.0</p>
        <form method="dialog"><button>关闭</button></form>
      </dialog>
    </main>
  );
}
