import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSettings } from '../context/SettingsContext';
import {
  getProfile,
  getExperiences,
  getProjects,
  getSkills,
  getCertifications,
} from '../services/api';

import Hero from '../components/home/Hero';
import TechMarquee from '../components/home/TechMarquee';
import About from '../components/home/About';
import ExperienceTimeline from '../components/home/ExperienceTimeline';
import ProjectsSection from '../components/home/ProjectsSection';
import SkillsSection from '../components/home/SkillsSection';
import CertificationsSection from '../components/home/CertificationsSection';
import ContactSection from '../components/home/ContactSection';

export default function HomePage() {
  const { settings } = useSettings();
  const [profile, setProfile] = useState(null);
  const [experiences, setExperiences] = useState([]);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchAllData = async () => {
      try {
        const [
          profileRes,
          expRes,
          projectsRes,
          skillsRes,
          certsRes,
        ] = await Promise.allSettled([
          getProfile(),
          getExperiences(),
          getProjects(),
          getSkills(),
          getCertifications(),
        ]);

        if (isMounted) {
          if (profileRes.status === 'fulfilled' && profileRes.value.data?.data) {
            setProfile(profileRes.value.data.data);
          }
          if (expRes.status === 'fulfilled' && expRes.value.data?.data) {
            setExperiences(expRes.value.data.data);
          }
          if (projectsRes.status === 'fulfilled' && projectsRes.value.data?.data) {
            setProjects(projectsRes.value.data.data);
          }
          if (skillsRes.status === 'fulfilled' && skillsRes.value.data?.data) {
            setSkills(skillsRes.value.data.data);
          }
          if (certsRes.status === 'fulfilled' && certsRes.value.data?.data) {
            setCertifications(certsRes.value.data.data);
          }
        }
      } catch (err) {
        console.error('Error fetching homepage data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchAllData();

    return () => {
      isMounted = false;
    };
  }, []);

  const pageTitle = settings.siteTitle || (profile ? `${profile.name} — ${profile.role}` : 'Pranav Bandagle — Full Stack MERN & Java Developer');
  const pageDescription = settings.seoDescription || profile?.tagline || 'Full Stack MERN & Java Developer based in Mumbai, India. Building scalable, resilient, production-grade web systems.';

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="keywords" content="Pranav Bandagle, Full Stack Developer, MERN Stack, Java Developer, Spring Boot, React, Node.js, Mumbai" />
        <meta name="author" content={profile?.name || 'Pranav Bandagle'} />
        <meta name="robots" content="index, follow" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={profile?.avatar?.url || '/favicon.svg'} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={profile?.avatar?.url || '/favicon.svg'} />
      </Helmet>

      <div>
        <Hero
          profile={profile}
          experiences={experiences}
          projects={projects}
          skills={skills}
          loading={loading}
        />
        <TechMarquee skills={skills} />
        <About profile={profile} />
        <ExperienceTimeline experiences={experiences} loading={loading} />
        <ProjectsSection projects={projects} loading={loading} />
        <SkillsSection skills={skills} loading={loading} />
        <CertificationsSection certifications={certifications} loading={loading} />
        <ContactSection profile={profile} />
      </div>
    </>
  );
}
