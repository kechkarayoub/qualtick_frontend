/**
 * Features Content
 * 
 * Versioned content for features modal
 */

import { ModalContent } from '../types';

// Translation function type for compatibility
type TranslationFunction = (key: string, options?: { defaultValue?: string }) => string;

export const getFeaturesContent = (version?: string, t?: TranslationFunction): ModalContent => {
  const latestVersion = 'v1.0.0';
  
  // Default translation function if none provided
  const translate = t || ((key: string, options?: { defaultValue?: string }) => options?.defaultValue || key);
  
  return {
    id: 'features',
    title: translate('features:title', { defaultValue: 'Features' }),
    version: latestVersion,
    lastUpdated: new Date('2024-01-01'),
    content: {
      hero: {
        title: translate('features:hero.title', { defaultValue: 'Quality Management for Every Team' }),
        subtitle: translate('features:hero.subtitle', { 
          defaultValue: 'Tools to organize quality work, review performance, and improve processes' 
        })
      },
      coreFeatures: {
        title: translate('features:coreFeatures.title', { defaultValue: 'Core Features' }),
        items: [
          {
            title: translate('features:coreFeatures.items.patientManagement.title', { defaultValue: 'Quality Records' }),
            description: translate('features:coreFeatures.items.patientManagement.description', { 
              defaultValue: 'Keep quality documents, observations, and supporting evidence organized and accessible.' 
            }),
            icon: 'team-management'
          },
          {
            title: translate('features:coreFeatures.items.appointmentScheduling.title', { defaultValue: 'Process Reviews' }),
            description: translate('features:coreFeatures.items.appointmentScheduling.description', { 
              defaultValue: 'Coordinate reviews and follow-up activities to keep quality work moving across teams.' 
            }),
            icon: 'calendar'
          },
          {
            title: translate('features:coreFeatures.items.realtimeCommunication.title', { defaultValue: 'Real-time Communication' }),
            description: translate('features:coreFeatures.items.realtimeCommunication.description', { 
              defaultValue: 'Keep teams informed with account notifications and clear communication around quality activities.' 
            }),
            icon: 'chat'
          },
          {
            title: translate('features:coreFeatures.items.performanceAnalytics.title', { defaultValue: 'Performance Analytics' }),
            description: translate('features:coreFeatures.items.performanceAnalytics.description', { 
              defaultValue: 'Review quality indicators and trends to understand performance and identify opportunities to improve.' 
            }),
            icon: 'analytics'
          },
          {
            title: translate('features:coreFeatures.items.treatmentManagement.title', { defaultValue: 'Improvement Actions' }),
            description: translate('features:coreFeatures.items.treatmentManagement.description', { 
              defaultValue: 'Record follow-up actions, assign ownership, and monitor progress toward resolution.' 
            }),
            icon: 'documents'
          },
          {
            title: translate('features:coreFeatures.items.mobileApplication.title', { defaultValue: 'Mobile Application' }),
            description: translate('features:coreFeatures.items.mobileApplication.description', { 
              defaultValue: 'Access all features on the go with our native mobile apps for iOS and Android devices.' 
            }),
            icon: 'mobile'
          }
        ]
      },
      advancedFeatures: {
        title: translate('features:advancedFeatures.title', { defaultValue: 'Advanced Features' }),
        items: [
          {
            title: translate('features:advancedFeatures.items.realtimeMonitoring.title', { defaultValue: 'Quality Performance Tracking' }),
            description: translate('features:advancedFeatures.items.realtimeMonitoring.description', { 
              defaultValue: 'Follow quality indicators and action status to keep improvement work visible.' 
            }),
            icon: 'clock'
          },
          {
            title: translate('features:advancedFeatures.items.thirdPartyIntegrations.title', { defaultValue: 'Third-party Integrations' }),
            description: translate('features:advancedFeatures.items.thirdPartyIntegrations.description', { 
              defaultValue: 'Connect quality work with the tools your organization already uses, where integrations are available.' 
            }),
            icon: 'integration'
          },
          {
            title: translate('features:advancedFeatures.items.advancedSecurity.title', { defaultValue: 'Advanced Security' }),
            description: translate('features:advancedFeatures.items.advancedSecurity.description', { 
              defaultValue: 'Enterprise-grade security with data encryption, secure authentication, and privacy controls.' 
            }),
            icon: 'security'
          }
        ]
      },
      callToAction: {
        title: translate('features:callToAction.title', { defaultValue: 'Ready to Get Started?' }),
        description: translate('features:callToAction.description', { 
          defaultValue: 'Bring your quality processes, records, and improvement activities together with Qualitick.' 
        })
      }
    }
  };
};

// For backward compatibility
export const featuresContent: Record<string, ModalContent> = {
  'v1.0.0': getFeaturesContent('v1.0.0')
};