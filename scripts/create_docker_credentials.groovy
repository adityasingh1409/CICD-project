import jenkins.model.*
import com.cloudbees.plugins.credentials.*
import com.cloudbees.plugins.credentials.domains.*
import com.cloudbees.plugins.credentials.impl.UsernamePasswordCredentialsImpl
import com.cloudbees.plugins.credentials.CredentialsScope

// Fill these with real credentials before running in the Jenkins Script Console
def DOCKER_USER = 'CHANGE_ME_USER'
def DOCKER_PASS = 'CHANGE_ME_PASS'

def instance = Jenkins.getInstance()
def store = com.cloudbees.plugins.credentials.SystemCredentialsProvider.getInstance().getStore()
def domain = Domain.global()

def id = 'docker-hub-credentials'
def existing = com.cloudbees.plugins.credentials.CredentialsProvider.lookupCredentials(com.cloudbees.plugins.credentials.common.StandardUsernamePasswordCredentials.class, instance).find{ it.id == id }
if (existing != null) {
    store.removeCredentials(domain, existing)
}

def c = new UsernamePasswordCredentialsImpl(CredentialsScope.GLOBAL, id, 'Docker Hub credentials (created via script)', DOCKER_USER, DOCKER_PASS)
store.addCredentials(domain, c)
instance.save()

println "Credential '${id}' created/updated. Please verify in Manage Jenkins -> Credentials."
