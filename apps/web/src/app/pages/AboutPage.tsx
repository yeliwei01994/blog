import { Link } from 'react-router-dom';
import { BaseLayout } from '../components/BaseLayout';
import { SITE } from '../../site/site-config';

export function AboutPage() {
  return (
    <BaseLayout title="关于" description="叶厉为的个人档案与代表工作。">
      <div className="shell">
        <header className="page-hero">
          <div>
            <p className="eyebrow">ABOUT</p>
            <h1>关于我</h1>
          </div>
        </header>
        <section className="codex-book" aria-label="作者简介">
          <div className="codex-leaf">
            <p className="eyebrow">I · PROFILE</p>
            <h2>你好，我是{SITE.author}。</h2>
            <dl>
              <dt>毕业院校</dt>
              <dd>Tokai University</dd>
              <dt>研究与开发方向</dt>
              <dd>计算机视觉、深度学习、Agent 开发</dd>
              <dt>技术栈</dt>
              <dd>Rust · Python · TypeScript · React · PyTorch</dd>
            </dl>
            <div className="codex-links">
              <a href={SITE.social[0].href} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
              <Link to="/guestbook/">Guestbook →</Link>
            </div>
            <span className="folio" aria-hidden="true">— i —</span>
          </div>
          <div className="codex-leaf">
            <p className="eyebrow">II · SELECTED WORK</p>
            <h2>代表工作</h2>
            <h3>非接触式疲劳评估</h3>
            <p>在 Tokai University，我研究如何通过面部视频评估疲劳状态。</p>
            <h3>YOLOv8 工业视觉与多目标跟踪</h3>
            <p>用 YOLOv8 做区域人数统计和目标跟踪，也做过图像尺寸测量与工业视觉检测。</p>
            <h3>Agent 编排与工程系统</h3>
            <p>我在这里记录 Agent 工作流的编排过程，以及服务拆分和数据存储中的工程取舍。</p>
            <span className="folio" aria-hidden="true">— ii —</span>
          </div>
        </section>
      </div>
    </BaseLayout>
  );
}
