import { Link } from 'react-router-dom';
import { BaseLayout } from '../components/BaseLayout';
import { SITE } from '../../site/site-config';

const FOCUS_AREAS = ['计算机视觉', '深度学习', 'Rust / Go', '工程开发'] as const;

export function AboutPage() {
  return (
    <BaseLayout title="关于" description="叶厉为是谁，做过哪些项目，为什么写这个博客。">
      <header className="page-hero shell">
        <div>
          <p className="eyebrow">关于</p>
          <h1>关于我</h1>
          <p className="page-hero__desc">
            做视觉算法，也做工程开发。最近在学 Rust 和 Go。
          </p>
        </div>
      </header>

      <section className="shell content-section about-profile-grid" aria-label="作者简介">
        <aside className="author-card" aria-label="个人名片">
          <div className="author-card__header">
            <div className="author-card__monogram" aria-hidden="true">
              叶
            </div>
            <div>
              <h2 className="author-card__name">{SITE.author}</h2>
              <p className="author-card__role">视觉算法与工程开发</p>
            </div>
          </div>

          <dl className="author-card__facts">
            <div className="author-card__fact">
              <dt>毕业院校</dt>
              <dd>Tokai University</dd>
            </div>
            <div className="author-card__fact">
              <dt>研究课题</dt>
              <dd>基于面部视频的非接触式疲劳评估</dd>
            </div>
          </dl>

          <div>
            <p className="footer-heading">在做的方向</p>
            <ul className="author-tags" aria-label="技术方向">
              {FOCUS_AREAS.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>

          <div className="author-card__links">
            <a href="https://github.com/yeliwei01994" target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
            <Link to="/guestbook/">给我留言 →</Link>
          </div>
        </aside>

        <div className="about-prose">
          <p className="about-lead">你好，我是叶厉为。</p>

          <div className="about-section">
            <h2>做过什么</h2>
            <p>
              我毕业于 Tokai University，研究方向是基于面部视频的非接触式疲劳评估。读书和工作这几年，除了疲劳评估，还做过 YOLOv8 区域人数统计、目标跟踪、图像尺寸测量和工业视觉检测。
            </p>
          </div>

          <div className="about-section">
            <h2>最近在学什么</h2>
            <p>
              这段时间主要在学 Rust 和 Go，计算机视觉、深度学习和工程开发也一直在做。比起把代码写到能跑，我现在更在意服务怎么拆、数据怎么存、项目怎么组织才更稳。
            </p>
          </div>

          <div className="about-section">
            <h2>为什么写这个博客</h2>
            <p>
              {SITE.title} 是我留给自己的笔记本。学了什么、项目里怎么做的、在哪儿踩了坑，都尽量照实写下来。零散的排障记录放在一起，回头翻的时候，能看清当时是怎么一步步想过来的。
            </p>
          </div>
        </div>
      </section>
    </BaseLayout>
  );
}
