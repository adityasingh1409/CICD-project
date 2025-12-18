import jenkins.model.*
import com.cloudbees.plugins.credentials.*
import com.cloudbees.plugins.credentials.domains.*
import com.cloudbees.plugins.credentials.impl.UsernamePasswordCredentialsImpl
import com.cloudbees.jenkins.plugins.sshcredentials.impl.BasicSSHUserPrivateKey
import com.cloudbees.plugins.credentials.CredentialsScope

import hudson.util.Secret

// Create placeholder credentials and a pipeline job

def instance = Jenkins.getInstance()

def domain = Domain.global()
def store = com.cloudbees.plugins.credentials.SystemCredentialsProvider.getInstance().getStore()

// Docker Hub username/password placeholder
def dockerId = 'docker-hub-credentials'
def existingDocker = com.cloudbees.plugins.credentials.CredentialsProvider.lookupCredentials(com.cloudbees.plugins.credentials.common.StandardUsernamePasswordCredentials.class, instance).find{ it.id == dockerId }
if (existingDocker == null) {
  // Provide non-empty placeholder values so `withCredentials` in pipelines doesn't fail with "parameter not set".
  def placeholderUser = 'dockeruser_placeholder'
  def placeholderPass = 'dockerpass_placeholder'
  def dockerCred = new UsernamePasswordCredentialsImpl(CredentialsScope.GLOBAL, dockerId, 'Docker Hub credentials (placeholder)', placeholderUser, placeholderPass)
  store.addCredentials(domain, dockerCred)
}

// EC2 SSH key placeholder
def sshId = 'aws-ec2-ssh-key'
def existingSsh = com.cloudbees.plugins.credentials.CredentialsProvider.lookupCredentials(com.cloudbees.plugins.credentials.common.StandardCredentials.class, instance).find{ it.id == sshId }
if (existingSsh == null) {
    def keySource = new BasicSSHUserPrivateKey.DirectEntryPrivateKeySource("")
    def sshCred = new BasicSSHUserPrivateKey(CredentialsScope.GLOBAL, sshId, 'ubuntu', keySource, '', 'EC2 SSH key (placeholder)')
    store.addCredentials(domain, sshCred)
}

// Create Pipeline job if it doesn't exist
def jobName = 'cicd-pipeline'
if (instance.getItem(jobName) == null) {
    def xml = '''<flow-definition plugin="workflow-job@2.40">
  <actions/>
  <description>CI pipeline</description>
  <keepDependencies>false</keepDependencies>
  <properties/>
  <definition class="org.jenkinsci.plugins.workflow.cps.CpsScmFlowDefinition" plugin="workflow-cps@2.93">
    <scm class="hudson.plugins.git.GitSCM" plugin="git@4.10.0">
      <configVersion>2</configVersion>
      <userRemoteConfigs>
        <hudson.plugins.git.UserRemoteConfig>
          <url>https://github.com/adityasingh1409/CICD-project.git</url>
        </hudson.plugins.git.UserRemoteConfig>
      </userRemoteConfigs>
      <branches>
        <hudson.plugins.git.BranchSpec>
          <name>*/main</name>
        </hudson.plugins.git.BranchSpec>
      </branches>
      <doGenerateSubmoduleConfigurations>false</doGenerateSubmoduleConfigurations>
      <submoduleCfg class="list"/>
      <extensions/>
    </scm>
    <scriptPath>Jenkinsfile</scriptPath>
    <lightweight>true</lightweight>
  </definition>
  <triggers/>
  <disabled>false</disabled>
</flow-definition>'''
    def is = new ByteArrayInputStream(xml.getBytes('UTF-8'))
    instance.createProjectFromXML(jobName, is)
}

instance.save()
