/**
 * About Us Content
 * 
 * Versioned content for about us modal
 */

import { ModalContent } from '../types';

// Translation function type for compatibility
type TranslationFunction = (key: string, options?: { defaultValue?: string }) => string;

export const getAboutUsContent = (version?: string, t?: TranslationFunction): ModalContent => {
  const latestVersion = 'v1.0.0';
  
  // Default translation function if none provided
  const translate = t || ((key: string, options?: { defaultValue?: string }) => options?.defaultValue || key);
  
  return {
    id: 'about-us',
    title: translate('aboutUs:title', { defaultValue: 'About Us' }),
    version: latestVersion,
    lastUpdated: new Date('2024-01-01'),
    content: {
      hero: {
        title: translate('aboutUs:hero.title', { defaultValue: 'Welcome to Qualitick' }),
        subtitle: translate('aboutUs:hero.subtitle', { defaultValue: 'Quality Management, Made Clear' })
      },
      mission: {
        title: translate('aboutUs:mission.title', { defaultValue: 'Our Mission' }),
        text: translate('aboutUs:mission.text', { 
          defaultValue: 'Qualitick helps organizations make quality management part of everyday work. Bring processes, records, reviews, and improvement actions together to support consistent outcomes and continuous improvement.' 
        })
      },
      features: {
        title: translate('aboutUs:features.title', { defaultValue: 'What We Offer' }),
        items: [
          {
            title: translate('aboutUs:features.items.patientManagement.title', { defaultValue: 'Quality Records' }),
            description: translate('aboutUs:features.items.patientManagement.description', { 
              defaultValue: 'Keep quality documents, evidence, and records organized so teams can find the information they need.' 
            }),
            icon: 'user-management'
          },
          {
            title: translate('aboutUs:features.items.healthcareWorkflow.title', { defaultValue: 'Process Improvement' }),
            description: translate('aboutUs:features.items.healthcareWorkflow.description', { 
              defaultValue: 'Make procedures, reviews, and follow-up actions easier to coordinate across your organization.' 
            }),
            icon: 'workflow'
          },
          {
            title: translate('aboutUs:features.items.digitalIntegration.title', { defaultValue: 'Digital Integration' }),
            description: translate('aboutUs:features.items.digitalIntegration.description', { 
              defaultValue: 'Centralize controlled documents and make current procedures and supporting records easier to access.' 
            }),
            icon: 'integration'
          }
        ]
      },
      values: {
        title: translate('aboutUs:values.title', { defaultValue: 'Our Values' }),
        items: [
          {
            title: translate('aboutUs:values.items.excellence.title', { defaultValue: 'Excellence' }),
            description: translate('aboutUs:values.items.excellence.description', { 
              defaultValue: 'Promoting consistent practices and measurable quality outcomes' 
            })
          },
          {
            title: translate('aboutUs:values.items.care.title', { defaultValue: 'Transparency' }),
            description: translate('aboutUs:values.items.care.description', { 
              defaultValue: 'Making responsibilities, evidence, and progress visible to teams' 
            })
          },
          {
            title: translate('aboutUs:values.items.innovation.title', { defaultValue: 'Innovation' }),
            description: translate('aboutUs:values.items.innovation.description', { 
              defaultValue: 'Using practical tools to support continuous improvement' 
            })
          },
          {
            title: translate('aboutUs:values.items.accessibility.title', { defaultValue: 'Accessibility' }),
            description: translate('aboutUs:values.items.accessibility.description', { 
              defaultValue: 'Making quality information easy for every team to access' 
            })
          }
        ]
      },
      contact: {
        title: translate('aboutUs:contact.title', { defaultValue: 'Get in Touch' }),
        text: translate('aboutUs:contact.text', { 
          defaultValue: 'Have questions about Qualitick or quality management? Contact our team for product support, partnerships, or general inquiries.' 
        }),
        email: translate('aboutUs:contact.email', { defaultValue: '{supportEmail}' })
      }
    }
  };
};

// For backward compatibility
export const aboutUsContent: Record<string, ModalContent> = {
  'v1.0.0': getAboutUsContent('v1.0.0')
};