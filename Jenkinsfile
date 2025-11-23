pipeline {
    agent any
    stages {
        stage('GIT PULL Buyer Profile') {
            steps {
                script {
                    sshagent(credentials : ['jenkins-key']) {
                        sh '''
                        ssh -tt ubuntu@10.160.0.16 << ENDSSH
                        cd /home/ubuntu/projects/bizup-bp
                        git pull origin main
                        exit 0
                        << ENDSSH
                        '''
                    }
                }
            }
        }
        stage('WEB Build Code') {
            steps {
                script {
                    sshagent(credentials : ['jenkins-key']) {
                        sh '''
                        ssh -tt ubuntu@10.160.0.16 << ENDSSH
                        cd /home/ubuntu/projects/bizup-bp
                        npm i && npm run build && pm2 restart bizup-bp && exit
                        << ENDSSH
                        '''
                    }
                }
            }
        }
    }
}
