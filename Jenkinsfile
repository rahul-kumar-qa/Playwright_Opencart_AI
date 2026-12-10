
 // Jenkinsfile
// Declarative Jenkins pipeline for Windows build agents

/*
Pipeline Stages:
1. Checkout source code from GitHub.
2. Install project dependencies using npm ci.
3. Install the selected Playwright browser and configure .env.
4. Run the selected test suite, excluding database tests.
5. Archive and publish test reports.
6. Send project-specific email notifications.
7. Allow users to select test suite, browser and execution mode.
*/

pipeline {
  agent any

  tools {
    git 'Default'
  }

  options {
    timestamps()
    skipDefaultCheckout(true)
  }

  parameters {
    choice(
      name: 'TEST_SUITE',
      choices: [
        'test:master',
        'test:e2e',
        'test:sanity',
        'test:regression',
        'test:api',
        'test:web',
        'test:datadriven'
      ],
      description: 'Select the test suite to run'
    )

    choice(
      name: 'BROWSER',
      choices: ['chromium', 'firefox', 'webkit'],
      description: 'Select the browser for tests'
    )

    choice(
      name: 'MODE',
      choices: ['headless', 'headed'],
      description: 'Run tests in headless or headed mode'
    )
  }

  environment {
    NODE_ENV = 'test'
    CI = '1'
  }

  stages {

    stage('🔄 Checkout') {
      steps {
        checkout scm

        // Remove previous execution reports
        powershell '''
          $folders = @(
            'reports',
            'custom-report',
            'allure-results',
            'allure-report',
            'test-results'
          )

          foreach ($folder in $folders) {
            if (Test-Path $folder) {
              Remove-Item $folder -Recurse -Force
            }
          }
        '''
      }
    }

    stage('📦 Install Dependencies') {
      steps {
        powershell 'npm ci'
      }
    }

    stage('🤖 Install Playwright Browsers & Dependencies') {
      steps {
        powershell "npx playwright install ${params.BROWSER}"

        // Create .env only if it does not already exist
        powershell '''
          if (-not (Test-Path '.env')) {
            Copy-Item '.env.example' '.env'
          }
        '''
      }
    }

    stage('▶️ Run Playwright Tests') {
      steps {
        script {
          def suite = params.TEST_SUITE
          def browserFlag = "--project=${params.BROWSER}"
          def modeFlag = params.MODE == 'headed' ? '--headed' : ''

          // Exclude database tests for the live application
          bat "npm run ${suite} -- ${browserFlag} ${modeFlag} --grep-invert @db"
        }
      }
    }
  }

  post {

    always {

      archiveArtifacts(
        artifacts: 'reports/**,custom-report/**,allure-results/**',
        allowEmptyArchive: true
      )

      junit(
        testResults: 'reports/results.xml',
        allowEmptyResults: true
      )

      script {
        if (fileExists('allure-results')) {
          allure(
            includeProperties: false,
            results: [[path: 'allure-results']]
          )
        }
      }

      publishHTML([
        allowMissing: true,
        alwaysLinkToLastBuild: true,
        keepAll: true,
        reportDir: 'reports',
        reportFiles: 'index.html',
        reportName: 'Playwright HTML Report'
      ])

      publishHTML([
        allowMissing: true,
        alwaysLinkToLastBuild: true,
        keepAll: true,
        reportDir: 'custom-report',
        reportFiles: '*.html',
        reportName: 'Custom Test Report'
      ])
    }

    success {
      powershell '''
        if (Test-Path 'allure-results') {
          Remove-Item 'allure-results' -Recurse -Force
        }
      '''
    }

    cleanup {

      emailext(
        subject: "Jenkins Build: ${env.JOB_NAME} #${env.BUILD_NUMBER} - ${currentBuild.currentResult}",

        body: """
          <h2>OpenCart - Playwright Test Execution Report</h2>

          <p><b>Job:</b> ${env.JOB_NAME}</p>
          <p><b>Build:</b> #${env.BUILD_NUMBER}</p>
          <p><b>Status:</b> ${currentBuild.currentResult}</p>
          <p><b>Test Suite:</b> ${params.TEST_SUITE}</p>
          <p><b>Browser:</b> ${params.BROWSER}</p>
          <p><b>Execution Mode:</b> ${params.MODE}</p>

          <p>
            <a href="${env.BUILD_URL}">
              Open Jenkins Build
            </a> |
            <a href="${env.BUILD_URL}Playwright_20HTML_20Report/">
              Open Playwright HTML Report
            </a> |
            <a href="${env.BUILD_URL}Custom_20Test_20Report/">
              Open Custom Report
            </a> |
            <a href="${env.BUILD_URL}allure/">
              Open Allure Report
            </a>
          </p>
        """,

        to: '$DEFAULT_RECIPIENTS',
        mimeType: 'text/html'
      )
    }
  }
}
