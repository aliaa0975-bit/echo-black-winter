using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using System.Reflection;

[InitializeOnLoad]
public static class EchoSlopeCheck {
    const string Key = "Echo.SlopeCheck";
    static EchoSlopeCheck() { EditorApplication.playModeStateChanged += Changed; }
    [MenuItem("ECHO/Test soldier B on forest terrain %#F8")]
    public static void Run() {
        if (EditorApplication.isPlayingOrWillChangePlaymode || !EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) return;
        EditorSceneManager.OpenScene("Assets/ECHO-Forest-Pilot/ForestPlayable.unity");
        SessionState.SetBool(Key,true);
        EditorApplication.EnterPlaymode();
    }
    static void Changed(PlayModeStateChange s) {
        if (!SessionState.GetBool(Key,false)) return;
        if(s==PlayModeStateChange.EnteredPlayMode) {
            Time.captureFramerate=30;
            EditorApplication.update+=Tick;
        }
        if(s==PlayModeStateChange.ExitingPlayMode){
            Time.captureFramerate=0;
            EditorApplication.update-=Tick;
            SessionState.SetBool(Key,false);
        }
    }

    static void Tick(){
        if(!EditorApplication.isPlaying || Time.time<.1f)return;
        var game=Object.FindAnyObjectByType<ForestPlayable>();
        if(game && game.enabled){

            const BindingFlags flags=BindingFlags.Instance|BindingFlags.NonPublic;
            typeof(ForestPlayable).GetField("combat",flags).SetValue(game,false);
            typeof(ForestPlayable).GetField("menu",flags).SetValue(game,false);
            game.enabled=false;
            foreach(var actor in game.actors)if(actor.index!=1)actor.gameObject.SetActive(false); else actor.GetComponent<ForestPilotRootMotion>().SlopeAudit=true;
            Debug.Log("SLOPE START");
        }
        if(Time.time>=24){
            Debug.Log("SLOPE DONE");
            EditorApplication.ExitPlaymode();
        }
    }
}

